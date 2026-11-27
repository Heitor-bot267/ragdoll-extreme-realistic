# RAGDOLL EXTREME-REALISTIC 3D EDITION
if not settings.exists("total_fractures"):
    settings.write_number("total_fractures", 0)

Render.set_view_mode(ViewMode.RAYCASTING_VIEW)
tiles.set_current_tilemap(tilemap("""level1"""))

class HumanBody:
    def __init__(self):
        self.blood = 5000
        self.conscious = True
        self.xray = False
        self.skull_hp = 100
        self.spine_hp = 100
        self.ribs_hp = 100
        self.arms_hp = 100
        self.pelvis_hp = 100
        self.legs_hp = 100
        self.brain_hp = 100
        self.heart_hp = 100
        self.liver_hp = 100

    def count_bones(self):
        total = 206
        if self.skull_hp <= 0:
            total -= 28
        if self.spine_hp <= 0:
            total -= 27
        if self.ribs_hp <= 0:
            total -= 25
        if self.arms_hp <= 0:
            total -= 64
        if self.pelvis_hp <= 0:
            total -= 2
        if self.legs_hp <= 0:
            total -= 60
        return total

    def damage(self, part: str, force: number):
        if part == "HEAD":
            self.skull_hp = max(0, self.skull_hp - force)
            if self.skull_hp < 50:
                self.brain_hp = max(0, self.brain_hp - force)
                self.conscious = False
        elif part == "CHEST":
            self.ribs_hp = max(0, self.ribs_hp - force)
            self.spine_hp = max(0, self.spine_hp - force // 2)
            if self.ribs_hp < 60:
                self.heart_hp = max(0, self.heart_hp - force)
                self.blood = max(0, self.blood - 850)
        elif part == "ABDOMEN":
            self.pelvis_hp = max(0, self.pelvis_hp - force)
            self.liver_hp = max(0, self.liver_hp - force)
            self.blood = max(0, self.blood - 650)
        elif part == "ARMS":
            self.arms_hp = max(0, self.arms_hp - force)
        elif part == "LEGS":
            self.legs_hp = max(0, self.legs_hp - force)
        if self.blood <= 1500 or self.heart_hp <= 0:
            self.conscious = False
        settings.write_number("total_fractures", 206 - self.count_bones())

    def heal(self):
        self.skull_hp = 100
        self.spine_hp = 100
        self.ribs_hp = 100
        self.arms_hp = 100
        self.pelvis_hp = 100
        self.legs_hp = 100
        self.brain_hp = 100
        self.heart_hp = 100
        self.liver_hp = 100
        self.blood = 5000
        self.conscious = True

class Joint:
    def __init__(self, x: number, y: number):
        self.x = x
        self.y = y
        self.ox = x
        self.oy = y

    def step(self, g: number, bx: number, by: number, mode: str):
        vx = (self.x - self.ox) * 0.96
        vy = (self.y - self.oy) * 0.96
        self.ox = self.x
        self.oy = self.y
        self.x += vx
        self.y += vy + g
        if mode == "Black Hole":
            dx = bx - self.x
            dy = by - self.y
            d = Math.sqrt(dx * dx + dy * dy)
            if d > 2:
                self.x += (dx / d) * 2.2
                self.y += (dy / d) * 2.2
        elif mode == "Tornado":
            self.x += Math.sin(game.runtime() / 150) * 2.5
            self.y -= 0.7
        self.y = Math.clamp(18, 110, self.y)
        self.x = Math.clamp(10, 150, self.x)

class Link:
    def __init__(self, p1: Joint, p2: Joint, dist: number):
        self.p1 = p1
        self.p2 = p2
        self.dist = dist

    def solve(self):
        dx = self.p2.x - self.p1.x
        dy = self.p2.y - self.p1.y
        d = Math.sqrt(dx * dx + dy * dy)
        if d > 0:
            diff = (self.dist - d) / d * 0.45
            self.p1.x -= dx * diff
            self.p1.y -= dy * diff
            self.p2.x += dx * diff
            self.p2.y += dy * diff

body = HumanBody()
head = Joint(80, 42)
chest = Joint(80, 54)
pelvis = Joint(80, 74)
hand_l = Joint(64, 66)
hand_r = Joint(96, 66)
foot_l = Joint(72, 102)
foot_r = Joint(88, 102)

pts = [head, chest, pelvis, hand_l, hand_r, foot_l, foot_r]
links = [
    Link(head, chest, 12),
    Link(chest, pelvis, 20),
    Link(chest, hand_l, 18),
    Link(chest, hand_r, 18),
    Link(pelvis, foot_l, 28),
    Link(pelvis, foot_r, 28)
]

b_blood = statusbars.create(55, 4, StatusBarKind.health)
b_blood.max = 5000
b_blood.value = 5000
b_blood.set_color(2, 15)
b_blood.set_position(32, 8)
b_blood.set_label("BLOOD", 1)

b_bones = statusbars.create(55, 4, StatusBarKind.energy)
b_bones.max = 206
b_bones.value = 206
b_bones.set_color(7, 15)
b_bones.set_position(125, 8)
b_bones.set_label("BONES", 1)

lbl = fancyText.create("Sniper Rifle", 160, 1, fancyText.bold_sans_7)
lbl.set_position(80, 18)

aim_img = image.create(11, 11)
aim_img.draw_circle(5, 5, 4, 2)
aim = sprites.create(aim_img, SpriteKind.player)
aim.z = 50
controller.move_sprite(aim, 120, 120)
aim.set_stay_in_screen(True)

npc_img = image.create(12, 16)
npc_img.fill_rect(3, 0, 6, 5, 4)
npc_img.fill_rect(2, 5, 8, 6, 7)
npc = sprites.create(npc_img, SpriteKind.enemy)
npc.set_position(25, 102)
npc.vx = 18
npc.set_bounce_on_wall(True)
characterAnimations.loop_frames(npc, [npc_img], 200, characterAnimations.rule(Predicate.MOVING))

weapon = "Sniper Rifle"
disaster = "None"
hx = 80
hy = 50
menu_on = False

def open_menu():
    global menu_on
    if menu_on:
        return
    menu_on = True
    m = miniMenu.create_menu(
        miniMenu.create_menu_item("Sniper Rifle"),
        miniMenu.create_menu_item("Katana"),
        miniMenu.create_menu_item("Flamethrower"),
        miniMenu.create_menu_item("Impact Cannon"),
        miniMenu.create_menu_item("X-Ray Mode"),
        miniMenu.create_menu_item("Black Hole"),
        miniMenu.create_menu_item("Tornado"),
        miniMenu.create_menu_item("Zero Gravity"),
        miniMenu.create_menu_item("Meteor Shower"),
        miniMenu.create_menu_item("Medical Heal")
    )
    m.set_position(80, 65)
    m.z = 100
    def on_sel(sel, idx):
        global weapon, disaster, hx, hy, menu_on
        if sel == "X-Ray Mode":
            body.xray = not body.xray
            music.magic_wand.play()
        elif sel == "Black Hole" or sel == "Tornado" or sel == "Zero Gravity":
            disaster = "None" if disaster == sel else sel
            hx = randint(40, 120)
            hy = randint(30, 80)
            music.siren.play()
            npc.say_text("DANGER: " + sel, 1000, False)
        elif sel == "Meteor Shower":
            scene.camera_shake(6, 500)
            music.big_crash.play()
            aim.start_effect(effects.fire, 500)
            for p in pts:
                p.oy += 12
            body.damage("CHEST", 45)
        elif sel == "Medical Heal":
            body.heal()
            disaster = "None"
            head.y = 35
            music.power_up.play()
        else:
            weapon = sel
            fancyText.set_text(lbl, weapon)
            music.ba_ding.play()
        b_blood.value = body.blood
        b_bones.value = body.count_bones()
        sprites.destroy(m)
        menu_on = False
    miniMenu.on_button_pressed(m, miniMenu.Button.A, on_sel)

controller.B.on_event(ControllerButtonEvent.PRESSED, open_menu)

def shoot():
    if menu_on:
        return
    scaling.scale_to_percent(aim, 125, ScaleDirection.UNIFORMLY, ScaleAnchor.MIDDLE)
    parts = ["HEAD", "CHEST", "ABDOMEN", "ARMS", "ARMS", "LEGS", "LEGS"]
    best_p: Joint = None
    best_part = ""
    min_d = 24
    for i in range(len(pts)):
        p = pts[i]
        d = Math.sqrt((p.x - aim.x) ** 2 + (p.y - aim.y) ** 2)
        if d < min_d:
            min_d = d
            best_p = p
            best_part = parts[i]
    if best_p != None:
        f = 16 if weapon == "Sniper Rifle" else (28 if weapon == "Impact Cannon" else 8)
        dmg = 50 if weapon == "Sniper Rifle" else (80 if weapon == "Impact Cannon" else 35)
        music.big_crash.play()
        if weapon == "Flamethrower":
            aim.start_effect(effects.fire, 200)
        ang = Math.atan2(best_p.y - aim.y, best_p.x - aim.x)
        best_p.ox -= Math.cos(ang) * f
        best_p.oy -= Math.sin(ang) * f - 4
        body.damage(best_part, dmg)
        b_blood.value = body.blood
        b_bones.value = body.count_bones()
        if body.count_bones() < 150:
            npc.say_text("BROKEN BONES!", 800, False)

controller.A.on_event(ControllerButtonEvent.PRESSED, shoot)

canvas = image.create(160, 120)
spr = sprites.create(canvas, SpriteKind.food)
spr.z = 20

def tick():
    canvas.fill(15 if body.xray else 0)
    Render.move_with_controller(0, 0, 1)
    if aim.scale > 1:
        scaling.scale_to_percent(aim, 100, ScaleDirection.UNIFORMLY, ScaleAnchor.MIDDLE)
    if disaster == "Black Hole":
        canvas.fill_circle(hx, hy, 9, 15)
        canvas.draw_circle(hx, hy, 12, 10)
    elif disaster == "Tornado":
        canvas.draw_line(80, 20, 80 + Math.sin(game.runtime() / 100) * 20, 110, 9)
    for p in pts:
        p.step(0.0 if disaster == "Zero Gravity" else 0.35, hx, hy, disaster)
    if body.conscious and body.legs_hp > 30 and disaster == "None":
        head.y -= 0.45
        chest.y -= 0.35
    for _ in range(4):
        for l in links:
            l.solve()
    c = 1 if body.xray else 5
    canvas.draw_line(chest.x, chest.y, pelvis.x, pelvis.y, c)
    canvas.draw_line(chest.x, chest.y, hand_l.x, hand_l.y, c)
    canvas.draw_line(chest.x, chest.y, hand_r.x, hand_r.y, c)
    canvas.draw_line(pelvis.x, pelvis.y, foot_l.x, foot_l.y, c)
    canvas.draw_line(pelvis.x, pelvis.y, foot_r.x, foot_r.y, c)
    if body.xray:
        canvas.fill_circle((chest.x + pelvis.x) // 2, (chest.y + pelvis.y) // 2, 2, 7 if body.heart_hp > 50 else 2)
        canvas.print("X-RAY FRACTURES: " + str(settings.read_number("total_fractures")), 15, 110, 7)
    canvas.fill_circle(head.x, head.y, 5, 1 if body.xray else (5 if body.conscious else 2))

game.on_update(tick)
