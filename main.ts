// RAGDOLL ROBLOX 3D - LAUDO MEDICO E CAUSA DA MORTE (PARTE 1)
if (!settings.exists("total_fractures")) {
    settings.writeNumber("total_fractures", 0)
}

scene.setBackgroundColor(12)
Render.setViewMode(ViewMode.raycastingView)

let mapImg = image.create(16, 16)
mapImg.fill(0)
mapImg.drawRect(0, 0, 16, 16, 1)
mapImg.setPixel(4, 4, 2)
mapImg.setPixel(11, 4, 3)
mapImg.setPixel(4, 11, 4)
mapImg.setPixel(11, 11, 5)
tiles.setTilemap(tiles.createTilemap(
    hex`100010000101010101010101010101010101010000000000000000000000000001010000000000000000000000000001010000020000000000000003000000010100000000000000000000000000000101000000000000000000000000000001010000000000000000000000000000010100000000000000000000000000000101000000000000000000000000000001010000000000000000000000000000010100000400000000000000050000000101000000000000000000000000000001010000000000000000000000000000010100000000000000000000000000000101010101010101010101010101010101`,
    mapImg,
    [sprites.castle.tileDarkGrass1, sprites.castle.tilePath5, sprites.dungeon.floorLight0, sprites.dungeon.floorDark0, sprites.castle.tileGrass1, sprites.dungeon.hazardLava0],
    TileScale.Sixteen
))

class HumanBody {
    hp: number
    blood: number
    conscious: boolean
    xray: boolean
    emotion: string
    skull_hp: number
    spine_hp: number
    ribs_hp: number
    arms_hp: number
    pelvis_hp: number
    legs_hp: number
    brain_hp: number
    heart_hp: number
    aorta_hp: number
    lungs_hp: number
    liver_hp: number
    stomach_hp: number
    femoral_hp: number
    shock_class: number
    rapid_loss: number
    last_bleed_time: number
    bone_density: number
    remodeling: boolean
    last_hit_organ: string
    bpm: number
    oxygen: number
    adrenaline: number
    panic: number
    dizziness: number
    pain: number
    severity_label: string
    severity_color: number
    death_cause: string
    popup_text: string
    popup_sub: string
    popup_color: number
    popup_x: number
    popup_y: number
    popup_timer: number

    constructor() {
        this.hp = 100
        this.blood = 5000
        this.conscious = true
        this.xray = false
        this.emotion = "HAPPY"
        this.skull_hp = 100
        this.spine_hp = 100
        this.ribs_hp = 100
        this.arms_hp = 100
        this.pelvis_hp = 100
        this.legs_hp = 100
        this.brain_hp = 100
        this.heart_hp = 100
        this.aorta_hp = 100
        this.lungs_hp = 100
        this.liver_hp = 100
        this.stomach_hp = 100
        this.femoral_hp = 100
        this.shock_class = 1
        this.rapid_loss = 0
        this.last_bleed_time = 0
        this.bone_density = 100
        this.remodeling = false
        this.last_hit_organ = ""
        this.bpm = 75
        this.oxygen = 99
        this.adrenaline = 10
        this.panic = 5
        this.dizziness = 0
        this.pain = 0
        this.severity_label = "FRACO"
        this.severity_color = 7
        this.death_cause = ""
        this.popup_text = ""
        this.popup_sub = ""
        this.popup_color = 7
        this.popup_x = 80
        this.popup_y = 50
        this.popup_timer = 0
    }

    countBones(): number {
        let total = 206
        if (this.skull_hp <= 0) total -= 28
        if (this.spine_hp <= 0) total -= 27
        if (this.ribs_hp <= 0) total -= 25
        if (this.arms_hp <= 0) total -= 64
        if (this.pelvis_hp <= 0) total -= 2
        if (this.legs_hp <= 0) total -= 60
        return total
    }

    getHpPercent(): number { return Math.round(this.hp) }
    getBloodPercent(): number { return Math.round((this.blood / 5000) * 100) }
    getBloodLostPercent(): number { return 100 - this.getBloodPercent() }
    getBonesPercent(): number { return Math.round((this.countBones() / 206) * 100) }

    getBoneClass(): string {
        if (this.bone_density >= 80) return "NORMAL"
        if (this.bone_density >= 60) return "OSTEOPENIA"
        if (this.countBones() <= 206) return "OSTEOPOR. GRAVE"
        return "OSTEOPOROSE"
    }

    getFragilityMultiplier(): number {
        if (this.bone_density >= 80) return 1.0
        if (this.bone_density >= 60) return 1.6
        if (this.bone_density >= 45) return 2.4
        return 3.5
    }

    damage(part: string, boneDmg: number, bloodLoss: number = 0, isPiercing: boolean = false, hitX: number = 80, hitY: number = 50) {
        let now = game.runtime()
        if (now - this.last_bleed_time < 1500) this.rapid_loss += bloodLoss
        else this.rapid_loss = bloodLoss
        this.last_bleed_time = now

        let extraBleed = 0
        this.last_hit_organ = ""

        if (part == "HEAD") {
            this.skull_hp = Math.max(0, this.skull_hp - Math.round(boneDmg * this.getFragilityMultiplier()))
            if (isPiercing || this.skull_hp < 45) {
                this.brain_hp = Math.max(0, this.brain_hp - boneDmg * 2)
                this.last_hit_organ = "CEREBRO"
                extraBleed += 600
                if (this.brain_hp <= 0) { this.hp = 0; this.conscious = false }
            }
        } else if (part == "CHEST") {
            this.ribs_hp = Math.max(0, this.ribs_hp - Math.round(boneDmg * this.getFragilityMultiplier()))
            this.spine_hp = Math.max(0, this.spine_hp - Math.idiv(boneDmg, 2))
            if (isPiercing || this.ribs_hp < 55) {
                let roll = randint(0, 2)
                if (roll == 0) {
                    this.heart_hp = Math.max(0, this.heart_hp - boneDmg * 2)
                    this.last_hit_organ = "CORACAO"
                    extraBleed += 1200
                } else if (roll == 1) {
                    this.aorta_hp = Math.max(0, this.aorta_hp - boneDmg * 2)
                    this.last_hit_organ = "AORTA"
                    extraBleed += 1600
                } else {
                    this.lungs_hp = Math.max(0, this.lungs_hp - boneDmg)
                    this.last_hit_organ = "PULMOES"
                    extraBleed += 700
                }
            }
        } else if (part == "ABDOMEN") {
            this.pelvis_hp = Math.max(0, this.pelvis_hp - Math.round(boneDmg * this.getFragilityMultiplier()))
            if (isPiercing || boneDmg >= 35) {
                if (randint(0, 1) == 0) {
                    this.liver_hp = Math.max(0, this.liver_hp - boneDmg)
                    this.last_hit_organ = "FIGADO"
                    extraBleed += 950
                } else {
                    this.stomach_hp = Math.max(0, this.stomach_hp - boneDmg)
                    this.last_hit_organ = "ESTOMAGO"
                    extraBleed += 550
                }
            }
        } else if (part == "ARMS") {
            this.arms_hp = Math.max(0, this.arms_hp - Math.round(boneDmg * this.getFragilityMultiplier()))
        } else if (part == "LEGS") {
            this.legs_hp = Math.max(0, this.legs_hp - Math.round(boneDmg * this.getFragilityMultiplier()))
            if (isPiercing || boneDmg >= 35) {
                this.femoral_hp = Math.max(0, this.femoral_hp - boneDmg)
                this.last_hit_organ = "ART. FEMORAL"
                extraBleed += 1100
            }
        }

        let totalBloodLoss = bloodLoss + extraBleed
        this.rapid_loss += extraBleed
        this.blood = Math.max(0, this.blood - totalBloodLoss)
        let lostPct = this.getBloodLostPercent()

        let bleedBonePenalty = Math.idiv(totalBloodLoss, 30) + Math.idiv(lostPct, 4)
        this.bone_density = Math.max(10, this.bone_density - Math.idiv(boneDmg, 3) - bleedBonePenalty)

        let realBoneDmg = Math.round(boneDmg * this.getFragilityMultiplier())
        this.hp = Math.max(0, this.hp - Math.idiv(realBoneDmg, 2))

        if (this.bone_density < 45 && boneDmg >= 10) {
            let cascadeDmg = Math.idiv(realBoneDmg, 2)
            this.ribs_hp = Math.max(0, this.ribs_hp - cascadeDmg)
            this.spine_hp = Math.max(0, this.spine_hp - cascadeDmg)
            this.pelvis_hp = Math.max(0, this.pelvis_hp - cascadeDmg)
            this.arms_hp = Math.max(0, this.arms_hp - cascadeDmg)
            this.legs_hp = Math.max(0, this.legs_hp - cascadeDmg)
        }

        if (lostPct < 15) this.shock_class = 1
        else if (lostPct < 30) this.shock_class = 2
        else if (lostPct < 40) this.shock_class = 3
        else this.shock_class = 4

        let rapidFatal = (this.rapid_loss >= 1150 && lostPct >= 28)
        let organFatal = (this.brain_hp <= 0 || this.heart_hp <= 0 || this.aorta_hp <= 0)
        let isFatal = (this.hp <= 0 || lostPct >= 40 || rapidFatal || organFatal)

        if (isFatal) {
            if (this.death_cause == "") {
                if (this.brain_hp <= 0 || this.skull_hp <= 0) this.death_cause = "TRAUMA CEREBRAL"
                else if (this.aorta_hp <= 0) this.death_cause = "RUPTURA DA AORTA"
                else if (this.heart_hp <= 0) this.death_cause = "PARADA CARDIACA"
                else if (rapidFatal) this.death_cause = "HEMORRAGIA FULMINANTE"
                else if (lostPct >= 40) this.death_cause = "CHOQUE HIPOVOLEMICO"
                else this.death_cause = "FALENCIA MULTIPLA"
            }
            this.conscious = false
            this.hp = 0
            this.shock_class = 4
            this.emotion = "DEAD"
        } else if (lostPct >= 25 || this.lungs_hp < 50 || this.hp < 45) {
            this.emotion = (lostPct >= 25 || this.lungs_hp < 50) ? "TIRED" : "CRYING"
        } else {
            this.emotion = "SCARED"
        }

        this.adrenaline = Math.min(100, this.adrenaline + 45)
        this.panic = Math.min(100, this.panic + 40)
        this.pain = Math.min(100, this.pain + Math.idiv(realBoneDmg, 2) + Math.idiv(totalBloodLoss, 25))

        if (isFatal || this.last_hit_organ == "CEREBRO" || this.last_hit_organ == "CORACAO" || this.last_hit_organ == "AORTA") {
            this.severity_label = "FATAL"
            this.severity_color = 2
        } else if (this.last_hit_organ == "ART. FEMORAL" || this.last_hit_organ == "PULMOES" || this.last_hit_organ == "FIGADO" || this.pain >= 75) {
            this.severity_label = "PERIGOSO"
            this.severity_color = 2
        } else if (this.last_hit_organ == "ESTOMAGO" || realBoneDmg >= 40 || this.pain >= 50) {
            this.severity_label = "GRAVE"
            this.severity_color = 4
        } else if (realBoneDmg >= 20 || this.pain >= 25) {
            this.severity_label = "MEDIO"
            this.severity_color = 5
        } else {
            this.severity_label = "FRACO"
            this.severity_color = 7
        }
        if (this.last_hit_organ == "CEREBRO") this.popup_text = "CEREBRO: MORTE IMEDIATA"
        else if (this.last_hit_organ == "CORACAO") this.popup_text = "CORACAO: PARADA CARDIACA"
        else if (this.last_hit_organ == "AORTA") this.popup_text = "AORTA: HEMORRAGIA MACICA"
        else if (this.last_hit_organ == "PULMOES") this.popup_text = "PULMAO: HIPOXIA / SEM AR"
        else if (this.last_hit_organ == "FIGADO") this.popup_text = "FIGADO: SANGRAMENTO INTERNO"
        else if (this.last_hit_organ == "ESTOMAGO") this.popup_text = "ESTOMAGO: PERFURACAO"
        else if (this.last_hit_organ == "ART. FEMORAL") this.popup_text = "FEMORAL: SANGUE ARTERIAL"
        else if (part == "HEAD") this.popup_text = "CRANIO: TRAUMA / TONTEIRA"
        else if (part == "CHEST") this.popup_text = "TORAX: COSTELA FRATURADA"
        else if (part == "ABDOMEN") this.popup_text = "ABDOMEN: IMPACTO VISCERAL"
        else if (part == "LEGS") this.popup_text = "PERNA: MOBILIDADE REDUZIDA"
        else this.popup_text = "BRACO: CONTUSAO OSSEA"
        this.popup_sub = "DOR: " + this.severity_label + (isFatal ? " [MORTE]" : " [NAO FATAL]")
        this.popup_color = this.severity_color
        this.popup_x = Math.round(hitX)
        this.popup_y = Math.round(hitY) - 8
        this.popup_timer = now + 2100
        settings.writeNumber("total_fractures", 206 - this.countBones())
    }
    bleedTick() {
        if (!this.conscious && this.hp <= 0) return
        let leak = 0
        if (this.aorta_hp < 60) leak += 35
        if (this.femoral_hp < 60) leak += 25
        if (this.liver_hp < 60) leak += 18
        if (this.lungs_hp < 60) leak += 12
        if (this.stomach_hp < 60) leak += 10
        if (leak > 0) {
            this.blood = Math.max(0, this.blood - leak)
            if (this.getBloodLostPercent() >= 40) {
                if (this.death_cause == "") this.death_cause = "HEMORRAGIA INTERNA"
                this.conscious = false
                this.hp = 0
                this.shock_class = 4
                this.emotion = "DEAD"
                this.severity_label = "FATAL"
                this.severity_color = 2
            }
        }
    }
    updateVitals(armed: boolean) {
        if (!this.conscious && this.hp <= 0) {
            this.bpm = 0; this.oxygen = 0; this.adrenaline = 0; this.panic = 0; this.dizziness = 100
            this.severity_label = "FATAL"; this.severity_color = 2
            return
        }
        if (armed) {
            this.adrenaline = Math.min(100, this.adrenaline + 2)
            this.panic = Math.min(100, this.panic + 2)
        } else {
            this.adrenaline = Math.max(10, this.adrenaline - 1)
            this.panic = Math.max(5, this.panic - 1)
        }
        this.pain = Math.max(0, this.pain - 1)
        let lostPct = this.getBloodLostPercent()
        this.dizziness = Math.min(100, lostPct * 2 + (100 - this.skull_hp))
        this.oxygen = Math.max(40, 99 - Math.idiv(100 - this.lungs_hp, 2) - Math.idiv(lostPct, 2))
        if (lostPct >= 35) this.bpm = Math.max(35, 160 - (lostPct - 35) * 15)
        else this.bpm = Math.min(185, 72 + Math.idiv(this.adrenaline, 2) + lostPct * 2)
    }
    remodelStep() {
        if (!this.remodeling) return
        this.bone_density = Math.min(100, this.bone_density + 2)
        this.skull_hp = Math.min(100, this.skull_hp + 5)
        this.spine_hp = Math.min(100, this.spine_hp + 5)
        this.ribs_hp = Math.min(100, this.ribs_hp + 5)
        this.arms_hp = Math.min(100, this.arms_hp + 5)
        this.pelvis_hp = Math.min(100, this.pelvis_hp + 5)
        this.legs_hp = Math.min(100, this.legs_hp + 5)
        if (this.bone_density >= 100 && this.countBones() == 206) {
            this.remodeling = false
        }
    }
    heal() {
        this.hp = 100; this.blood = 5000; this.conscious = true; this.emotion = "HAPPY"
        this.brain_hp = 100; this.heart_hp = 100; this.aorta_hp = 100; this.lungs_hp = 100
        this.liver_hp = 100; this.stomach_hp = 100; this.femoral_hp = 100
        this.shock_class = 1; this.rapid_loss = 0; this.last_hit_organ = ""
        this.bpm = 75; this.oxygen = 99; this.adrenaline = 10; this.panic = 5; this.dizziness = 0
        this.pain = 0; this.severity_label = "FRACO"; this.severity_color = 7; this.death_cause = ""
        this.remodeling = true
    }
}
class Joint {
    x: number; y: number; ox: number; oy: number; partName: string
    constructor(x: number, y: number, partName: string) {
        this.x = x; this.y = y; this.ox = x; this.oy = y; this.partName = partName
    }
    step(g: number, bx: number, by: number, mode: string): number {
        let vx = (this.x - this.ox) * 0.92
        let vy = (this.y - this.oy) * 0.92
        this.ox = this.x; this.oy = this.y
        this.x += vx; this.y += vy + g
        if (mode == "Black Hole") {
            let dx = bx - this.x; let dy = by - this.y
            let d = Math.sqrt(dx * dx + dy * dy)
            if (d > 2) { this.x += (dx / d) * 2.6; this.y += (dy / d) * 2.6 }
        }
        let impactForce = 0
        if (this.y > 101) {
            if (vy > 5.0) impactForce = Math.round((vy - 4.5) * 7)
            this.y = 101; this.oy = this.y + vy * 0.25
        }
        if (this.y < 24) this.y = 24
        if (this.x < 10) {
            if (vx < -5.5) impactForce = Math.max(impactForce, Math.round((-vx - 5.0) * 6))
            this.x = 10
        }
        if (this.x > 150) {
            if (vx > 5.5) impactForce = Math.max(impactForce, Math.round((vx - 5.0) * 6))
            this.x = 150
        }
        return impactForce
    }
}
class Link {
    p1: Joint; p2: Joint; dist: number; stiff: number
    breakable: boolean; broken: boolean; limbPart: string
    constructor(p1: Joint, p2: Joint, dist: number, stiff: number = 0.85, breakable: boolean = false, limbPart: string = "CHEST") {
        this.p1 = p1; this.p2 = p2; this.dist = dist; this.stiff = stiff
        this.breakable = breakable; this.broken = false; this.limbPart = limbPart
    }
    solve(allowBreak: boolean): boolean {
        if (this.broken) return false
        let dx = this.p2.x - this.p1.x
        let dy = this.p2.y - this.p1.y
        let d = Math.sqrt(dx * dx + dy * dy)
        if (allowBreak && this.breakable && d > this.dist + 22) {
            this.broken = true
            return true
        }
        if (d > 0) {
            let diff = (this.dist - d) / d * 0.5 * this.stiff
            this.p1.x -= dx * diff; this.p1.y -= dy * diff
            this.p2.x += dx * diff; this.p2.y += dy * diff
        }
        return false
    }
}
let body = new HumanBody()
let head = new Joint(80, 40, "HEAD")
let chest = new Joint(80, 54, "CHEST")
let pelvis = new Joint(80, 74, "ABDOMEN")
let hand_l = new Joint(68, 72, "ARMS")
let hand_r = new Joint(92, 72, "ARMS")
let foot_l = new Joint(74, 101, "LEGS")
let foot_r = new Joint(86, 101, "LEGS")
let pts = [head, chest, pelvis, hand_l, hand_r, foot_l, foot_r]
let link_head = new Link(head, chest, 14, 0.95, true, "HEAD")
let link_spine = new Link(chest, pelvis, 20, 0.98, false, "CHEST")
let link_posture = new Link(head, pelvis, 34, 0.75, false, "CHEST")
let link_arm_l = new Link(chest, hand_l, 19, 0.85, true, "ARMS")
let link_arm_r = new Link(chest, hand_r, 19, 0.85, true, "ARMS")
let link_leg_l = new Link(pelvis, foot_l, 28, 0.90, true, "LEGS")
let link_leg_r = new Link(pelvis, foot_r, 28, 0.90, true, "LEGS")
let link_feet = new Link(foot_l, foot_r, 10, 0.40, false, "LEGS")
let links = [link_head, link_spine, link_posture, link_arm_l, link_arm_r, link_leg_l, link_leg_r, link_feet]
let b_hp = statusbars.create(46, 4, StatusBarKind.Health)
b_hp.max = 100; b_hp.value = 100; b_hp.setColor(7, 2); b_hp.setPosition(26, 5); b_hp.z = 95
let b_blood = statusbars.create(46, 4, StatusBarKind.Magic)
b_blood.max = 5000; b_blood.value = 5000; b_blood.setColor(2, 15); b_blood.setPosition(80, 5); b_blood.z = 95
let b_bones = statusbars.create(46, 4, StatusBarKind.Energy)
b_bones.max = 206; b_bones.value = 206; b_bones.setColor(5, 15); b_bones.setPosition(134, 5); b_bones.z = 95
let lbl = fancyText.create("Punch", 160, 1, fancyText.bold_sans_7)
lbl.setPosition(80, 22); lbl.z = 95
let aim_img = image.create(11, 11)
aim_img.drawCircle(5, 5, 4, 2); aim_img.setPixel(5, 5, 5)
let aim = sprites.create(aim_img, SpriteKind.Player)
aim.z = 99; aim.setFlag(SpriteFlag.RelativeToCamera, true); controller.moveSprite(aim, 145, 145); aim.setStayInScreen(true)
let talk_anchor = sprites.create(image.create(1, 1), SpriteKind.Enemy)
talk_anchor.z = 96; talk_anchor.setFlag(SpriteFlag.RelativeToCamera, true)
let weapon = "Punch"; let disaster = "None"; let arena_item = "None"; let car_x = -30
let hx = 80; let hy = 50; let hotbar_page = 0; let flash_timer = 0; let flee_timer = 0; let aggro_timer = 0
let grabbed_joint: Joint = null; let walk_dir = 1; let is_paused = false
let next_state_time = 3000; let next_chat_time = 2000; let fear_cooldown = 0
let last_aim_x = 80; let last_aim_y = 60; let impact_cooldown = 0

function isArmedWeapon(): boolean { return weapon != "Punch" && weapon != "Kick" }
function updateHUD() { b_hp.value = body.hp; b_blood.value = body.blood; b_bones.value = body.countBones() }
function dummySay(msg: string) { if (body.conscious) talk_anchor.sayText(msg, 1400, false) }

function healCharacter() {
    body.heal()
    for (let l of links) l.broken = false
    disaster = "None"; arena_item = "None"; flee_timer = 0; aggro_timer = 0
    head.x = 80; head.y = 40; chest.x = 80; chest.y = 54; pelvis.x = 80; pelvis.y = 74
    hand_l.x = 68; hand_l.y = 72; hand_r.x = 92; hand_r.y = 72; foot_l.x = 74; foot_l.y = 101; foot_r.x = 86; foot_r.y = 101
    dummySay("ORGAOS E OSSOS REGENERADOS!"); music.powerUp.play(); updateHUD()
}

function reviveCharacter() {
    body.heal()
    body.remodeling = false
    body.bone_density = 100
    body.skull_hp = 100; body.spine_hp = 100; body.ribs_hp = 100
    body.arms_hp = 100; body.pelvis_hp = 100; body.legs_hp = 100
    for (let l of links) l.broken = false

    disaster = "None"; arena_item = "None"
    flee_timer = 0; aggro_timer = 0; grabbed_joint = null; body.popup_timer = 0

    head.x = 80; head.y = 40; head.ox = 80; head.oy = 40
    chest.x = 80; chest.y = 54; chest.ox = 80; chest.oy = 54
    pelvis.x = 80; pelvis.y = 74; pelvis.ox = 80; pelvis.oy = 74
    hand_l.x = 68; hand_l.y = 72; hand_l.ox = 68; hand_l.oy = 72
    hand_r.x = 92; hand_r.y = 72; hand_r.ox = 92; hand_r.oy = 72
    foot_l.x = 74; foot_l.y = 101; foot_l.ox = 74; foot_l.oy = 101
    foot_r.x = 86; foot_r.y = 101; foot_r.ox = 86; foot_r.oy = 101

    settings.writeNumber("total_fractures", 0)
    updateHUD()
    music.powerUp.play()
    talk_anchor.sayText("ESTOU VIVO E NOVO EM FOLHA!", 1500, false)
}

scene.systemMenu.addEntry(
    () => "Reiniciar",
    () => reviveCharacter(),
    img`. . . 7 7 7 . . . 7 1 1 1 7 . . 7 1 7 1 7 . . . 7 7 7 . . .`
)

function setWeapon(w: string) {
    weapon = w; fancyText.setText(lbl, weapon); music.baDing.play()
    if (isArmedWeapon() && body.conscious) {
        aggro_timer = 0
        body.emotion = "SHOCKED"
        dummySay("EU ME RENDO! MAOS AO ALTO!")
    } else {
        flee_timer = 0
    }
}

controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    let best_p: Joint = null; let min_d = 24
    for (let p of pts) {
        let d = Math.sqrt((p.x - aim.x) ** 2 + (p.y - aim.y) ** 2)
        if (d < min_d) { min_d = d; best_p = p }
    }
    if (best_p != null) {
        grabbed_joint = best_p; last_aim_x = aim.x; last_aim_y = aim.y
        if (body.conscious) { body.emotion = "SHOCKED"; dummySay("EI! ME SOLTA!"); music.jumpUp.play() }
    }
})

controller.B.onEvent(ControllerButtonEvent.Released, function () {
    if (grabbed_joint != null) {
        grabbed_joint = null
        if (body.conscious && body.hp >= 45) { body.emotion = "ANGRY"; dummySay("NUNCA MAIS FACA ISSO!") }
    }
})

controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    scaling.scaleToPercent(aim, 130, ScaleDirection.Uniformly, ScaleAnchor.Middle)
    flash_timer = 4

    if (aim.y >= 105) {
        let slot = Math.idiv(aim.x, 20)
        if (hotbar_page == 0) {
            if (slot == 0) setWeapon("Punch")
            else if (slot == 1) setWeapon("Kick")
            else if (slot == 2) setWeapon("Knife")
            else if (slot == 3) setWeapon("Axe")
            else if (slot == 4) setWeapon("Hammer")
            else if (slot == 5) setWeapon("Pistol")
            else if (slot == 6) setWeapon("AK-47")
            else { hotbar_page = 1; music.baDing.play() }
        } else {
            if (slot == 0) setWeapon("Impact Cannon")
            else if (slot == 1) { body.xray = !body.xray; music.magicWand.play() }
            else if (slot == 2) { arena_item = (arena_item == "Trampoline") ? "None" : "Trampoline"; music.baDing.play() }
            else if (slot == 3) { arena_item = (arena_item == "Speeding Car") ? "None" : "Speeding Car"; car_x = -30; music.baDing.play() }
            else if (slot == 4) { arena_item = (arena_item == "Spinning Grinder") ? "None" : "Spinning Grinder"; music.baDing.play() }
            else if (slot == 5) healCharacter()
            else if (slot == 6) reviveCharacter()
            else { hotbar_page = 0; music.baDing.play() }
        }
        return
    }

    let best_p: Joint = null; let min_d = 26
    for (let p of pts) {
        let d = Math.sqrt((p.x - aim.x) ** 2 + (p.y - aim.y) ** 2)
        if (d < min_d) { min_d = d; best_p = p }
    }
    if (best_p != null) {
        let force = 10; let boneDmg = 15; let bloodLoss = 100; let piercing = false
        if (weapon == "Punch") { force = 11; boneDmg = 12; bloodLoss = 40; music.knock.play() }
        else if (weapon == "Kick") { force = 18; boneDmg = 20; bloodLoss = 80; music.smallCrash.play() }
        else if (weapon == "Knife") { force = 7; boneDmg = 15; bloodLoss = 550; piercing = true; music.zapped.play(); aim.startEffect(effects.spray, 200) }
        else if (weapon == "Axe") { force = 16; boneDmg = 40; bloodLoss = 850; piercing = true; music.bigCrash.play(); scene.cameraShake(4, 150); aim.startEffect(effects.spray, 250) }
        else if (weapon == "Hammer") { force = 20; boneDmg = 55; bloodLoss = 200; music.bigCrash.play(); scene.cameraShake(5, 180) }
        else if (weapon == "Pistol") { force = 14; boneDmg = 28; bloodLoss = 450; piercing = true; music.pewPew.play(); scene.cameraShake(2, 100) }
        else if (weapon == "AK-47") { force = 17; boneDmg = 42; bloodLoss = 700; piercing = true; music.bigCrash.play(); scene.cameraShake(4, 150); aim.startEffect(effects.fire, 150) }
        else if (weapon == "Impact Cannon") { force = 32; boneDmg = 80; bloodLoss = 1200; piercing = true; music.bigCrash.play(); scene.cameraShake(6, 300); aim.startEffect(effects.ashes, 300) }

        let ang = Math.atan2(best_p.y - aim.y, best_p.x - aim.x)
        best_p.ox -= Math.cos(ang) * force; best_p.oy -= Math.sin(ang) * force - 4
        body.damage(best_p.partName, boneDmg, bloodLoss, piercing, best_p.x, best_p.y); updateHUD()

        if (body.conscious) {
            if (isArmedWeapon()) {
                flee_timer = game.runtime() + 4000; aggro_timer = 0
            } else {
                aggro_timer = game.runtime() + 4500; flee_timer = 0
            }

            if (body.last_hit_organ != "") dummySay("AI!! ACERTOU MEU " + body.last_hit_organ + "!!")
            else if (body.bone_density < 45) dummySay("MEUS OSSOS ESTAO QUEBRANDO SOZINHOS!!")
            else if (body.emotion == "TIRED") dummySay("ESTOU TONTO... MUITO CANSADO...")
            else if (body.emotion == "CRYING") dummySay("BUAAA!! PARA POR FAVOR!")
            else if (isArmedWeapon()) dummySay("SOCORRO! ELE REALMENTE ATIROU!!")
            else dummySay("AGORA VOCE ME IRRITOU!! VEM CA!")
        }
    }
})

function drawEquippedWeapon(img: Image, x: number, y: number, w: string, firing: boolean) {
    let rx = Math.round(x); let ry = Math.round(y)
    if (firing) {
        if (w == "Pistol" || w == "AK-47" || w == "Impact Cannon") {
            img.fillCircle(rx + 6, ry - 2, w == "Impact Cannon" ? 7 : 4, 5)
            img.fillCircle(rx + 6, ry - 2, 2, 2)
        } else if (w == "Knife" || w == "Axe") {
            img.drawLine(rx - 6, ry - 6, rx + 6, ry + 6, 1)
            img.drawLine(rx - 5, ry - 6, rx + 7, ry + 6, 2)
        } else {
            img.drawCircle(rx, ry, 7, 1); img.drawCircle(rx, ry, 5, 5)
        }
    }
    if (w == "Punch") {
        img.fillRect(rx + 4, ry + 2, 5, 5, 5); img.drawRect(rx + 4, ry + 2, 5, 5, 2)
    } else if (w == "Kick") {
        img.fillRect(rx + 3, ry + 3, 7, 4, 8); img.fillRect(rx + 3, ry + 1, 3, 3, 8)
    } else if (w == "Knife") {
        img.fillRect(rx + 4, ry + 3, 3, 2, 4)
        img.drawLine(rx + 7, ry + 3, rx + 11, ry - 1, 1); img.drawLine(rx + 7, ry + 4, rx + 10, ry + 1, 13)
    } else if (w == "Axe") {
        img.drawLine(rx + 4, ry + 6, rx + 9, ry - 2, 4)
        img.fillRect(rx + 7, ry - 3, 4, 4, 13); img.drawLine(rx + 11, ry - 3, rx + 11, ry + 1, 2)
    } else if (w == "Hammer") {
        img.drawLine(rx + 5, ry + 6, rx + 5, ry - 2, 4); img.fillRect(rx + 2, ry - 4, 7, 4, 12)
    } else if (w == "Pistol") {
        img.fillRect(rx + 4, ry + 1, 6, 2, 12); img.fillRect(rx + 4, ry + 3, 2, 3, 4)
    } else if (w == "AK-47") {
        img.fillRect(rx + 3, ry + 1, 9, 2, 15); img.fillRect(rx + 2, ry + 2, 3, 3, 4); img.fillRect(rx + 6, ry + 3, 2, 3, 4)
    } else if (w == "Impact Cannon") {
        img.fillRect(rx + 3, ry - 1, 10, 5, 11); img.drawRect(rx + 3, ry - 1, 10, 5, 2)
    }
}

function drawRobloxLimb(img: Image, x1: number, y1: number, x2: number, y2: number, thick: number, fillCol: number, borderCol: number, sideShade: number = 0) {
    let t = Math.max(1, thick)
    for (let s = 0; s <= 8; s++) {
        let px = Math.round(x1 + (x2 - x1) * (s / 8))
        let py = Math.round(y1 + (y2 - y1) * (s / 8))
        img.fillRect(px - t - 1, py - t - 1, t * 2 + 2, t * 2 + 2, borderCol)
    }
    for (let s = 0; s <= 8; s++) {
        let px = Math.round(x1 + (x2 - x1) * (s / 8))
        let py = Math.round(y1 + (y2 - y1) * (s / 8))
        img.fillRect(px - t, py - t, t * 2, t * 2, fillCol)

        if (sideShade > 0) {
            let sw = Math.min(t, sideShade)
            img.fillRect(px - t, py - t, sw, t * 2, 4)
        } else if (sideShade < 0) {
            let sw = Math.min(t, -sideShade)
            img.fillRect(px + t - sw, py - t, sw, t * 2, 4)
        }
    }
}
function getHotbarColor(page: number, idx: number): number {
    if (page == 0) {
        if (idx == 0) return 5
        if (idx == 1) return 8
        if (idx == 2) return 11
        if (idx == 3) return 4
        if (idx == 4) return 12
        if (idx == 5) return 10
        if (idx == 6) return 2
        return 7
    } else {
        if (idx == 0) return 2
        if (idx == 1) return 9
        if (idx == 2) return 8
        if (idx == 3) return 4
        if (idx == 4) return 11
        if (idx == 5) return 6
        if (idx == 6) return 7
        return 5
    }
}
let canvas = image.create(160, 120)
let spr = sprites.create(canvas, SpriteKind.Food)
spr.setPosition(80, 60); spr.z = 90; spr.setFlag(SpriteFlag.RelativeToCamera, true)
game.onUpdate(function () {
    if (Math.idiv(game.runtime(), 100) % 5 == 0) {
        body.bleedTick()
        body.updateVitals(isArmedWeapon())
        if (body.remodeling) body.remodelStep()
        updateHUD()
    }
    canvas.fill(body.xray ? 15 : 0)
    canvas.fillRect(0, 102, 160, 3, body.xray ? 1 : 11)
    canvas.print(body.getHpPercent() + "%", 14, 9, 7)
    canvas.print(body.getBloodPercent() + "%", 68, 9, 2)
    canvas.print(body.getBonesPercent() + "%", 122, 9, 5)
    Render.moveWithController(0, 0, 1)
    if (aim.scale > 1) scaling.scaleToPercent(aim, 100, ScaleDirection.Uniformly, ScaleAnchor.Middle)
    if (disaster == "Black Hole") { canvas.fillCircle(hx, hy, 9, 15); canvas.drawCircle(hx, hy, 12, 10) }
    if (arena_item == "Trampoline") {
        canvas.fillRect(62, 98, 36, 4, 8); canvas.drawRect(62, 98, 36, 4, 1)
        for (let j of pts) {
            if (j.x > 60 && j.x < 100 && j.y >= 96) {
                j.oy = j.y + 9.5; music.jumpUp.play()
                if (body.conscious) dummySay("UHUUL! QUE ALTO!")
            }
        }
    } else if (arena_item == "Speeding Car") {
        car_x += 3.2
        if (car_x > 190) car_x = -35
        let cx = Math.round(car_x)
        canvas.fillRect(cx - 14, 91, 28, 9, 2); canvas.fillRect(cx - 8, 85, 16, 6, 1)
        canvas.fillCircle(cx - 8, 100, 3, 15); canvas.fillCircle(cx + 8, 100, 3, 15)
        for (let j of pts) {
            if (Math.abs(j.x - car_x) < 15 && j.y > 83) {
                j.ox = j.x - 9; j.oy = j.y + 8
                if (game.runtime() > impact_cooldown) {
                    impact_cooldown = game.runtime() + 300
                    body.damage(j.partName, 28, 450, false, j.x, j.y); updateHUD()
                    music.bigCrash.play(); scene.cameraShake(4, 150); dummySay("FUI ATROPELADO!!")
                }
            }
        }
    } else if (arena_item == "Spinning Grinder") {
        let gx = 136; let gy = 97
        canvas.fillCircle(gx, gy, 9, 11)
        let blade = Math.sin(game.runtime() / 40) * 8
        canvas.drawLine(gx - blade, gy - 5, gx + blade, gy + 5, 2)
        for (let j of pts) {
            if (Math.sqrt((j.x - gx) ** 2 + (j.y - gy) ** 2) < 12) {
                j.ox = j.x + 6; j.oy = j.y + 7
                if (game.runtime() > impact_cooldown) {
                    impact_cooldown = game.runtime() + 200
                    body.damage(j.partName, 22, 750, true, j.x, j.y); updateHUD()
                    music.zapped.play(); aim.startEffect(effects.spray, 150); dummySay("AI!! A SERRA ESTA ME CORTANDO!")
                }
            }
        }
    }
    if (grabbed_joint != null) {
        let shake_speed = Math.sqrt((aim.x - last_aim_x) ** 2 + (aim.y - last_aim_y) ** 2)
        if (shake_speed > 9.5) {
            body.damage(grabbed_joint.partName, 14, 120, false, grabbed_joint.x, grabbed_joint.y); updateHUD(); music.knock.play(); scene.cameraShake(2, 80)
            if (body.conscious) dummySay("AI! MEUS OSSOS ESTAO QUEBRANDO!")
        }
    }
    last_aim_x = aim.x; last_aim_y = aim.y
    let max_impact = 0; let hit_part = "CHEST"
    for (let j of pts) {
        if (j == grabbed_joint) {
            j.ox = j.x - (aim.x - j.x) * 0.55; j.oy = j.y - (aim.y - j.y) * 0.55
            j.x = aim.x; j.y = aim.y
        } else {
            let imp = j.step(0.68, hx, hy, disaster)
            if (imp > max_impact) { max_impact = imp; hit_part = j.partName }
        }
    }
    if (max_impact > 0 && game.runtime() > impact_cooldown) {
        impact_cooldown = game.runtime() + 250
        body.damage(hit_part, max_impact, max_impact * 15, false, pelvis.x, pelvis.y); updateHUD(); music.smallCrash.play(); scene.cameraShake(3, 120)
        if (body.conscious) dummySay("AI! QUE PANCADA!")
    }
    let lostPct = body.getBloodLostPercent()
    let is_exhausted = (lostPct >= 20 || body.lungs_hp < 50)
    let surrendered = false
    let fleeing = false
    let chasing = false
    if (body.conscious && game.runtime() < flee_timer && !is_exhausted && body.hp >= 35 && grabbed_joint == null && disaster == "None") {
        fleeing = true; is_paused = false; body.emotion = "SCARED"
        walk_dir = (aim.x > pelvis.x) ? -1 : 1
        if (game.runtime() > fear_cooldown) { fear_cooldown = game.runtime() + 2500; dummySay("SOCORRO! ELE REALMENTE ATIROU!!") }
    } else if (body.conscious && !isArmedWeapon() && game.runtime() < aggro_timer && !is_exhausted && body.hp >= 35 && grabbed_joint == null && disaster == "None") {
        chasing = true; is_paused = false; body.emotion = "ANGRY"
        walk_dir = (aim.x > pelvis.x) ? 1 : -1
        let dist_punch = Math.sqrt((chest.x - aim.x) ** 2 + (chest.y - aim.y) ** 2)
        if (dist_punch < 26) {
            if (!link_arm_r.broken) { hand_r.x = aim.x; hand_r.y = aim.y }
            if (game.runtime() > fear_cooldown) {
                fear_cooldown = game.runtime() + 800; music.knock.play(); scene.cameraShake(4, 150)
                aim.x = Math.clamp(10, 150, aim.x + walk_dir * 22); aim.y = Math.clamp(10, 100, aim.y - 12)
                dummySay("TOMA ESSA!!")
            }
        } else if (game.runtime() > fear_cooldown) { fear_cooldown = game.runtime() + 2500; dummySay("VOLTA AQUI! EU VOU TE BATER!") }
    } else if (body.conscious && isArmedWeapon() && !is_exhausted && body.hp >= 45 && grabbed_joint == null && disaster == "None") {
        body.emotion = "SHOCKED"; surrendered = true; is_paused = true
        head.x += Math.sin(game.runtime() / 35) * 0.25
        if (!link_arm_l.broken) { hand_l.x = chest.x - 12; hand_l.y = head.y - 8 }
        if (!link_arm_r.broken) { hand_r.x = chest.x + 12; hand_r.y = head.y - 8 }
        if (game.runtime() > fear_cooldown) { fear_cooldown = game.runtime() + 3500; dummySay("EU ME RENDO! MAOS AO ALTO!") }
    }
    let can_walk = body.conscious && !link_leg_l.broken && !link_leg_r.broken && !link_head.broken
    if (can_walk && body.legs_hp > 40 && body.spine_hp > 40 && disaster == "None" && grabbed_joint == null) {
        let hunched = (lostPct >= 30 || body.bone_density < 60 || body.lungs_hp < 50)
        head.y -= hunched ? 1.05 : 1.35
        chest.y -= hunched ? 0.95 : 1.15
        pelvis.y -= 0.65
        if (surrendered) {
            foot_l.x = pelvis.x - 4; foot_r.x = pelvis.x + 4
        } else {
            let active_run = fleeing || chasing
            if (!active_run && game.runtime() > next_state_time) {
                is_paused = !is_paused
                next_state_time = game.runtime() + (is_paused ? randint(1800, 3200) : randint(3000, 5500))
                if (!is_paused && randint(0, 1) == 0) walk_dir = -walk_dir
            }
            if (is_paused && !active_run) {
                foot_l.x = pelvis.x - 4; foot_r.x = pelvis.x + 4
                if (!link_arm_l.broken) hand_l.x = chest.x - (lostPct >= 25 ? 7 : 10)
                if (!link_arm_r.broken) hand_r.x = chest.x + (lostPct >= 25 ? 7 : 10)
                if (lostPct >= 25) head.x += Math.sin(game.runtime() / 160) * 0.25
            } else {
                let speed = fleeing ? 0.75 : (chasing ? 0.60 : (lostPct >= 30 ? 0.06 : (lostPct >= 15 ? 0.11 : 0.16)))
                if (pelvis.x > 134) walk_dir = -1
                if (pelvis.x < 26) walk_dir = 1
                pelvis.x += walk_dir * speed; chest.x += walk_dir * speed; head.x += walk_dir * speed
                let step_wave = Math.sin(game.runtime() / (active_run ? 75 : (lostPct >= 25 ? 340 : 220)))
                foot_l.x = pelvis.x - 4 + step_wave * 5; foot_r.x = pelvis.x + 4 - step_wave * 5
                if (!link_arm_l.broken) hand_l.x = chest.x - 9 - step_wave * (active_run ? 7 : 3)
                if (!link_arm_r.broken && !(chasing && Math.abs(chest.x - aim.x) < 28)) {
                    hand_r.x = chest.x + 9 + step_wave * (active_run ? 7 : 3)
                }
            }
            if (!active_run && game.runtime() > next_chat_time) {
                next_chat_time = game.runtime() + randint(4200, 6500)
                if (lostPct >= 30) { body.emotion = "TIRED"; dummySay("MINHA PRESSAO CAIU... VOU DESMAIAR...") }
                else if (lostPct >= 15 || body.lungs_hp < 60) { body.emotion = "TIRED"; dummySay("ESTOU TONTO E SEM AR... PERDI SANGUE...") }
                else if (body.bone_density < 60) { body.emotion = "SCARED"; dummySay("MINHA DENSIDADE OSSEA ESTA BAIXA...") }
                else if (body.hp < 45 || body.getBonesPercent() < 65) { body.emotion = "CRYING"; dummySay("BUAAA! ESTOU TODO QUEBRADO!") }
                else { body.emotion = (body.hp >= 75) ? "HAPPY" : "ANGRY"; dummySay((body.hp >= 75) ? "ESTOU DANDO UMA VOLTINHA..." : "ESTOU COM RAIVA!") }
            }
        }
    } else if (body.conscious && (lostPct >= 25 || body.hp < 45)) {
        body.emotion = (lostPct >= 25) ? "TIRED" : "CRYING"
        if (game.runtime() > next_chat_time) {
            next_chat_time = game.runtime() + 3800
            dummySay(lostPct >= 25 ? "MUITO FRACO... SEM FORCAS..." : "BUAAA... ALGUEM ME CURA...")
        }
    }
    talk_anchor.setPosition(head.x, head.y - 10)
    let iterations = (body.spine_hp > 40) ? 8 : 3
    for (let k = 0; k < iterations; k++) {
        for (let l of links) {
            if (l.solve(grabbed_joint != null)) {
                body.damage(l.limbPart, 65, 1300, false, l.p2.x, l.p2.y)
                if (l.limbPart == "HEAD") { body.conscious = false; body.hp = 0 }
                updateHUD(); music.bigCrash.play(); scene.cameraShake(5, 250); aim.startEffect(effects.spray, 300)
                dummySay("AAAHHH!! MEU MEMBRO ARREBETOU!!")
            }
        }
    }
    if (link_head.broken) link_posture.broken = true
    if (link_leg_l.broken || link_leg_r.broken) link_feet.broken = true
    if (body.xray) {
        let boneCol = (body.bone_density >= 80) ? 7 : ((body.bone_density >= 60) ? 5 : ((body.bone_density >= 45) ? 4 : 2))
        if (!link_spine.broken) canvas.drawLine(chest.x, chest.y, pelvis.x, pelvis.y, boneCol)
        if (!link_arm_l.broken) canvas.drawLine(chest.x, chest.y, hand_l.x, hand_l.y, boneCol)
        else canvas.drawLine(hand_l.x - 4, hand_l.y, hand_l.x + 4, hand_l.y, 2)
        if (!link_arm_r.broken) canvas.drawLine(chest.x, chest.y, hand_r.x, hand_r.y, boneCol)
        else canvas.drawLine(hand_r.x - 4, hand_r.y, hand_r.x + 4, hand_r.y, 2)
        if (!link_leg_l.broken) canvas.drawLine(pelvis.x, pelvis.y, foot_l.x, foot_l.y, boneCol)
        else canvas.drawLine(foot_l.x, foot_l.y - 6, foot_l.x, foot_l.y, 2)
        if (!link_leg_r.broken) canvas.drawLine(pelvis.x, pelvis.y, foot_r.x, foot_r.y, boneCol)
        else canvas.drawLine(foot_r.x, foot_r.y - 6, foot_r.x, foot_r.y, 2)
        canvas.drawRect(head.x - 6, head.y - 6, 12, 11, boneCol)
        canvas.fillCircle(Math.round(head.x), Math.round(head.y) - 2, 2, body.brain_hp > 50 ? 7 : 2)
        canvas.fillCircle(Math.round(chest.x) - 2, Math.round(chest.y) + 2, 2, body.heart_hp > 50 ? 7 : 2)
        canvas.drawLine(Math.round(chest.x), Math.round(chest.y), Math.round(pelvis.x), Math.round(pelvis.y), body.aorta_hp > 50 ? 7 : 2)
        canvas.fillCircle(Math.round(chest.x) + 3, Math.round(chest.y) + 2, 2, body.lungs_hp > 50 ? 7 : 2)
        canvas.fillCircle(Math.round(pelvis.x) - 2, Math.round(pelvis.y) - 4, 2, body.liver_hp > 50 ? 7 : 2)
        canvas.fillCircle(Math.round(pelvis.x) + 2, Math.round(pelvis.y) - 3, 2, body.stomach_hp > 50 ? 7 : 2)
        canvas.drawLine(Math.round(pelvis.x), Math.round(pelvis.y), Math.round(foot_l.x), Math.round(foot_l.y), body.femoral_hp > 50 ? 7 : 2)
        let bpmCol = (body.bpm == 0 || body.bpm > 165 || body.bpm < 50) ? 2 : (body.bpm > 135 ? 4 : (body.bpm > 105 ? 5 : 7))
        let o2Col = (body.oxygen < 75) ? 2 : (body.oxygen < 85 ? 4 : (body.oxygen < 94 ? 5 : 7))
        let adrCol = (body.adrenaline >= 80) ? 2 : (body.adrenaline >= 55 ? 4 : (body.adrenaline >= 30 ? 5 : 7))
        let panCol = (body.panic >= 80) ? 2 : (body.panic >= 55 ? 4 : (body.panic >= 30 ? 5 : 7))
        let shockPct = Math.min(100, lostPct * 2)
        let shkCol = (shockPct >= 75) ? 2 : (shockPct >= 50 ? 4 : (shockPct >= 25 ? 5 : 7))
        let dizCol = (body.dizziness >= 75) ? 2 : (body.dizziness >= 50 ? 4 : (body.dizziness >= 25 ? 5 : 7))
        canvas.print("BPM:" + body.bpm, 4, 26, bpmCol)
        canvas.print("O2:" + body.oxygen + "%", 58, 26, o2Col)
        canvas.print("ADR:" + body.adrenaline + "%", 106, 26, adrCol)
        canvas.print("PAN:" + body.panic + "%", 4, 36, panCol)
        canvas.print("SHK:" + shockPct + "%", 58, 36, shkCol)
        canvas.print("DIZ:" + body.dizziness + "%", 106, 36, dizCol)
        canvas.print("DOR: " + body.severity_label, 4, 46, body.severity_color)
        canvas.print("DXA: " + body.getBoneClass(), 4, 56, boneCol)
        if (!body.conscious && body.hp <= 0 && body.death_cause != "") {
            canvas.print("CAUSA: " + body.death_cause, 4, 66, 2)
        }
    } else {
        let height_above_floor = Math.max(0, 101 - Math.round(pelvis.y))
        let shadow_half = Math.max(4, 15 - Math.idiv(height_above_floor, 4))
        let shadow_x = Math.round(pelvis.x)
        canvas.fillRect(shadow_x - shadow_half, 102, shadow_half * 2, 2, 15)
        let hx_p = Math.round(head.x)
        let hy_p = Math.round(head.y)
        let head_w = (lostPct >= 30) ? 10 : ((lostPct >= 15) ? 12 : 14)
        let head_half = Math.idiv(head_w, 2)
        let target_x = (aim.y < 105 && body.conscious) ? aim.x : (hx_p + walk_dir * 12)
        let target_y = (aim.y < 105 && body.conscious) ? aim.y : hy_p
        let look_x = Math.clamp(-3, 3, Math.idiv(target_x - hx_p, 8))
        let look_y = Math.clamp(-2, 2, Math.idiv(target_y - hy_p, 10))
        let limb_shade = (look_x > 0) ? 1 : ((look_x < 0) ? -1 : 0)
        let torso_thick = 7; let limb_thick = 3
        if (lostPct >= 30) { torso_thick = 4; limb_thick = 2 }
        else if (lostPct >= 15) { torso_thick = 5; limb_thick = 2 }
        let arm_off = torso_thick + 1
        if (!link_leg_l.broken) drawRobloxLimb(canvas, pelvis.x - 3, pelvis.y, foot_l.x, foot_l.y, limb_thick, 13, 12, limb_shade)
        else drawRobloxLimb(canvas, foot_l.x - 5, foot_l.y, foot_l.x + 5, foot_l.y, limb_thick, 13, 2, 0)
        if (!link_leg_r.broken) drawRobloxLimb(canvas, pelvis.x + 3, pelvis.y, foot_r.x, foot_r.y, limb_thick, 13, 12, limb_shade)
        else drawRobloxLimb(canvas, foot_r.x - 5, foot_r.y, foot_r.x + 5, foot_r.y, limb_thick, 13, 2, 0)
        drawRobloxLimb(canvas, chest.x, chest.y, pelvis.x, pelvis.y, torso_thick, 13, 12, look_x)
        if (!link_arm_l.broken) drawRobloxLimb(canvas, chest.x - arm_off, chest.y, hand_l.x, hand_l.y, limb_thick, 13, 12, limb_shade)
        else drawRobloxLimb(canvas, hand_l.x - 4, hand_l.y, hand_l.x + 4, hand_l.y, limb_thick, 13, 2, 0)
        if (!link_arm_r.broken) drawRobloxLimb(canvas, chest.x + arm_off, chest.y, hand_r.x, hand_r.y, limb_thick, 13, 12, limb_shade)
        else drawRobloxLimb(canvas, hand_r.x - 4, hand_r.y, hand_r.x + 4, hand_r.y, limb_thick, 13, 2, 0)
        let border_col = link_head.broken ? 2 : 12
        canvas.fillRect(hx_p - head_half, hy_p - 6, head_w, 12, border_col)
        canvas.fillRect(hx_p - head_half + 1, hy_p - 5, head_w - 2, 10, 13)
        if (look_x > 0) {
            canvas.fillRect(hx_p - head_half + 1, hy_p - 5, look_x, 10, 4)
        } else if (look_x < 0) {
            canvas.fillRect(hx_p + head_half - 1 + look_x, hy_p - 5, -look_x, 10, 4)
        }
        if (look_y > 0) {
            canvas.fillRect(hx_p - head_half + 1, hy_p - 5, head_w - 2, look_y, 4)
        } else if (look_y < 0) {
            canvas.fillRect(hx_p - head_half + 1, hy_p + 5 + look_y, head_w - 2, -look_y, 4)
        }
        let fx = hx_p + look_x
        let fy = hy_p + look_y
        if (!body.conscious || body.emotion == "DEAD" || link_head.broken) {
            canvas.drawLine(fx - 3, fy - 3, fx - 1, fy - 1, 15); canvas.drawLine(fx - 1, fy - 3, fx - 3, fy - 1, 15)
            canvas.drawLine(fx + 1, fy - 3, fx + 3, fy - 1, 15); canvas.drawLine(fx + 3, fy - 3, fx + 1, fy - 1, 15)
            canvas.drawLine(fx - 2, fy + 2, fx + 2, fy + 2, 15)
        } else if (body.emotion == "TIRED") {
            canvas.drawLine(fx - 3, fy - 2, fx - 1, fy - 2, 15)
            canvas.drawLine(fx + 1, fy - 2, fx + 3, fy - 2, 15)
            canvas.setPixel(fx - 2, fy - 1, 15); canvas.setPixel(fx + 2, fy - 1, 15)
            canvas.drawRect(fx - 2, fy + 1, 4, 2, 15)
        } else if (body.emotion == "CRYING") {
            canvas.drawLine(fx - 3, fy - 2, fx - 1, fy - 2, 15); canvas.drawLine(fx + 1, fy - 2, fx + 3, fy - 2, 15)
            let tear = Math.idiv(game.runtime(), 120) % 4
            canvas.fillRect(fx - 2, fy - 1, 1, 2 + tear, 8); canvas.fillRect(fx + 2, fy - 1, 1, 2 + tear, 8)
            canvas.drawRect(fx - 2, fy + 1, 4, 2, 15)
        } else if (body.emotion == "ANGRY") {
            canvas.drawLine(fx - 3, fy - 3, fx - 1, fy - 2, 2); canvas.drawLine(fx + 3, fy - 3, fx + 1, fy - 2, 2)
            canvas.fillRect(fx - 2, fy - 1, 1, 2, 15); canvas.fillRect(fx + 2, fy - 1, 1, 2, 15)
            canvas.drawRect(fx - 2, fy + 1, 4, 2, 15)
        } else if (body.emotion == "SHOCKED") {
            canvas.fillRect(fx - 3, fy - 3, 2, 2, 15); canvas.fillRect(fx + 1, fy - 3, 2, 2, 15)
            canvas.drawRect(fx - 1, fy + 1, 3, 2, 15)
        } else if (body.emotion == "SCARED") {
            canvas.drawLine(fx - 3, fy - 2, fx - 1, fy - 3, 15); canvas.drawLine(fx + 1, fy - 3, fx + 3, fy - 2, 15)
            canvas.fillRect(fx - 2, fy - 1, 1, 2, 15); canvas.fillRect(fx + 2, fy - 1, 1, 2, 15)
            canvas.drawLine(fx - 2, fy + 2, fx + 2, fy + 2, 15)
        } else {
            canvas.fillRect(fx - 2, fy - 2, 1, 2, 15); canvas.fillRect(fx + 2, fy - 2, 1, 2, 15)
            canvas.drawLine(fx - 2, fy + 1, fx - 1, fy + 2, 15); canvas.drawLine(fx - 1, fy + 2, fx + 1, fy + 2, 15); canvas.drawLine(fx + 1, fy + 2, fx + 2, fy + 1, 15)
        }
    }
    if (game.runtime() < body.popup_timer && body.popup_text != "") {
        body.popup_y -= 0.22
        let max_len = Math.max(body.popup_text.length, body.popup_sub.length)
        let box_w = max_len * 6 + 4
        let px = Math.clamp(3, 157 - box_w, Math.round(body.popup_x - Math.idiv(box_w, 2)))
        let py = Math.clamp(24, 82, Math.round(body.popup_y))
        canvas.fillRect(px - 2, py - 2, box_w, 20, 15)
        canvas.drawRect(px - 2, py - 2, box_w, 20, body.popup_color)
        canvas.print(body.popup_text, px, py, body.popup_color)
        canvas.print(body.popup_sub, px, py + 9, 1)
    }
    if (flash_timer > 0) flash_timer -= 1
    if (aim.y < 105) {
        drawEquippedWeapon(canvas, aim.x, aim.y, weapon, flash_timer > 0)
    }
    let labels = (hotbar_page == 0) ? ["SOC", "CHU", "FAC", "MAC", "MAR", "PIS", "AK", ">>"] : ["CAN", "RX", "TRA", "CAR", "SER", "CUR", "REV", "<<"]
    for (let i = 0; i < 8; i++) {
        let bx = i * 20
        canvas.fillRect(bx, 105, 19, 15, getHotbarColor(hotbar_page, i))
        canvas.drawRect(bx, 105, 19, 15, (aim.y >= 105 && Math.idiv(aim.x, 20) == i) ? 1 : 15)
        canvas.print(labels[i], bx + 2, 109, 1)
    }
})