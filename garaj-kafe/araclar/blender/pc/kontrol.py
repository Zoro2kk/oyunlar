# -*- coding: utf-8 -*-
"""Dışa aktarılmış FBX'leri geri alır, render eder ve ölçer.
  tek <ad> ...        : her parça iki açıdan  -> onizleme/<ad>_a.png, _b.png
  kasa <no> [set]     : kasa içinde takılı görünüm
  olc                 : bütün parçaların sayısal kontrolü"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kur import *
from mathutils.bvhtree import BVHTree
ON = os.path.join(BURASI, 'onizleme'); U = lambda p: Vector((-p[0], -p[2], p[1])); Ui = lambda p: Vector((-p[0], p[2], -p[1]))
def al(ad, yer=(0, 0, 0)):
    once = set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=os.path.join(CIKTI, ad + '.fbx')); yeni = [o for o in bpy.data.objects if o not in once]
    for o in yeni:
        o['parca'] = ad; o['ad'] = o.name.split('.')[0]
        for s in o.material_slots:
            k = s.material.name.split('.')[0]; s.material = malzeme(k) if k in MAL else s.material
    kok = [o for o in yeni if o.parent is None]
    for o in kok: o.location = o.location + U(yer)
    bpy.context.view_layer.update(); return yeni
def isik(r=.5, c=(0, 0, 0), g=1.0):
    s = bpy.context.scene; w = s.world or bpy.data.worlds.new('W'); s.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes.get('Background')
    tc = nt.nodes.new('ShaderNodeTexCoord'); gr = nt.nodes.new('ShaderNodeValToRGB'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1
    nt.links.new(tc.outputs['Generated'], sx.inputs[0]); nt.links.new(sx.outputs[2], mr.inputs[0]); nt.links.new(mr.outputs[0], gr.inputs[0]); nt.links.new(gr.outputs[0], bg.inputs[0])
    e = gr.color_ramp.elements; e[0].color = (.10, .09, .08, 1); e[1].color = (.75, .8, .9, 1); e[0].position = .35; e[1].position = .8; bg.inputs[1].default_value = 1.15 * g
    for d, p, z in (((.8, .9, .9), 20, .6), ((-.9, .5, .5), 11, .8), ((.2, .6, -1), 12, .5)):
        l = bpy.data.lights.new('I', 'AREA'); l.energy = p * r * r * 4 * g; l.size = r * z * 2; o = bpy.data.objects.new('I', l); s.collection.objects.link(o); v = U(Vector(d).normalized()); o.location = U(c) + v * r * 3.2; o.rotation_euler = (-v).to_track_quat('-Z', 'Y').to_euler()
def bak(poz, hedef, yol, lens=50, res=(640, 520)):
    s = bpy.context.scene; c = s.camera
    if not c: c = bpy.data.objects.new('K', bpy.data.cameras.new('K')); s.collection.objects.link(c); s.camera = c
    c.data.lens = lens; c.data.clip_start = .005; c.location = U(poz); c.rotation_euler = (U(hedef) - U(poz)).to_track_quat('-Z', 'Y').to_euler()
    bh.preview_settings(res, 24); s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.render.film_transparent = False; s.eevee.use_raytracing = True; bh.render(os.path.join(ON, yol))
def sinir(objs):
    p = [Ui(o.matrix_world @ v.co) for o in objs if o.type == 'MESH' for v in o.data.vertices]
    return Vector([min(q[i] for q in p) for i in range(3)]), Vector([max(q[i] for q in p) for i in range(3)])
ACI = {'kasa': ((1.0, .45, .9), (.9, .35, -1)), 'anakart': ((1, .35, .35), (.7, .5, -.9)), 'islemci': ((1, .5, .4), (-1, .4, .3)), 'sogutucu': ((1, .5, .6), (.4, .5, -1)), 'bellek': ((.5, .5, 1), (.9, .6, .5)), 'ekrankarti': ((.9, -.75, .5), (.8, .8, -.7)),
 'disk': ((.7, 1, .3), (.5, .5, -1)), 'guckaynagi': ((1, .8, .7), (.6, .5, -1)), 'ekran': ((.45, .3, 1), (.6, .35, -1)), 'klavyefare': ((-.15, .9, .8), (-.5, .35, .5))}
SET = {'1': ['anakart_1', 'islemci_1', 'sogutucu_1', 'bellek_1', 'ekrankarti_1', 'disk_1', 'guckaynagi_1'], '2': ['anakart_2', 'islemci_1', 'sogutucu_2', 'bellek_2', 'ekrankarti_3', 'disk_1', 'guckaynagi_1'], '3': ['anakart_2', 'islemci_1', 'sogutucu_2', 'bellek_2', 'ekrankarti_2', 'disk_1', 'guckaynagi_1']}
YUVAM = {'anakart': 'Anakart', 'islemci': 'Islemci', 'sogutucu': 'Sogutucu', 'bellek': 'Bellek', 'ekrankarti': 'EkranKarti', 'disk': 'Disk', 'guckaynagi': 'GucKaynagi'}
SOZ = {'Anakart': (-.085, .27, -.03), 'Islemci': (-.078, .33, -.05), 'Sogutucu': (-.072, .33, -.05), 'Bellek': (-.078, .33, .035), 'EkranKarti': (-.075, .21, -.04), 'Disk': (0, .08, .14), 'GucKaynagi': (0, .075, -.13)}
def tak(no, liste):
    k = al('kasa_' + no); yv = {o['ad'][5:]: Ui(o.matrix_world.translation) for o in k if o['ad'].startswith('yuva_')}; r = {'kasa_' + no: k}
    for a in liste: r[a] = al(a, yv[YUVAM[a.split('_')[0]]])
    return r
def temiz():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for me in list(bpy.data.meshes): bpy.data.meshes.remove(me)
def agac(objs, ince=0):
    v, f = [], []
    for o in objs:
        if o.type != 'MESH': continue
        n = len(v); v += [Ui(o.matrix_world @ q.co) for q in o.data.vertices]; f += [[n + i for i in p.vertices] for p in o.data.polygons]
    return BVHTree.FromPolygons(v, f, epsilon=0), v, f
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]; bh.reset_scene()
    if a[0] == 'tek':
        for ad in a[1:]:
            temiz(); ob = al(ad); mn, mx = sinir(ob); c = (mn + mx) / 2; r = (mx - mn).length / 2; isik(r, c)
            for i, d in enumerate(ACI[ad.split('_')[0]]): bak(c + Vector(d).normalized() * r * 3.05, c, '%s_%s.png' % (ad, 'ab'[i]))
    if a[0] == 'kasa':
        s = tak(a[1], a[2:] or SET[a[1]]); e = '_'.join(a[1:2] + ([a[2]] if len(a) > 2 else []))
        for o in s['kasa_' + a[1]]:
            if o['ad'] == 'YanKapak': o.hide_render = a[1] != '3' ; kp = o
        isik(.33, (0, .23, 0), 1.2)
        kp.hide_render = True; bak((1.02, .42, .28), (0, .235, -.01), 'kasa%s_ic.png' % e, 50, (1000, 900)); bak((.40, .40, .12), (-.03, .27, -.05), 'kasa%s_yakin.png' % e, 35, (1000, 800))
        kp.hide_render = False; bak((.75, .55, .85), (0, .22, 0), 'kasa%s_dis.png' % e, 50, (800, 800)); bak((.45, .45, -.95), (0, .22, 0), 'kasa%s_arka.png' % e, 50, (800, 800))
    if a[0] == 'yakin':                                                              # yakın çekimler: kart altı (alttan ışık), kasa önü, arka panel, soket
        for ad, poz, hed, isk in (('ekrankarti_1', (.16, -.26, .02), (.055, -.02, -.095), 1), ('ekrankarti_3', (.20, -.42, .06), (.06, -.03, -.02), 1), ('kasa_1', (.12, .40, .62), (0, .33, .22), 0), ('kasa_3', (.25, .62, .55), (0, .40, .10), 0), ('anakart_1', (.20, .15, .06), (0, .05, -.02), 0), ('guckaynagi_1', (.22, .16, -.28), (0, 0, -.05), 0)):
            temiz(); ob = al(ad); isik(.2, hed, 1.0)
            if isk:
                l = bpy.data.lights.new('A', 'AREA'); l.energy = 3; l.size = .5; o = bpy.data.objects.new('A', l); bpy.context.scene.collection.objects.link(o); o.location = U((.1, -.7, .1)); o.rotation_euler = (math.pi, 0, 0)
            bak(poz, hed, 'yakin_%s.png' % ad, 45, (800, 640))
    if a[0] == 'olc':
        import re
        for ad in a[1:] or sorted(f[:-4] for f in os.listdir(CIKTI) if f.endswith('.fbx') and f.split('_')[0] in ACI):
            temiz(); ob = al(ad); mn, mx = sinir(ob); ks = [o for o in ob if o.parent is None]; u = sum(len(p.vertices) - 2 for o in ob if o.type == 'MESH' for p in o.data.polygons)
            print('OLC %-13s min(%6.1f %6.1f %6.1f) max(%6.1f %6.1f %6.1f) boy(%5.1f %5.1f %5.1f) mm  ucgen %5d mlz %d kok %s' % (ad, *[q * 1000 for q in mn], *[q * 1000 for q in mx], *[q * 1000 for q in mx - mn], u, len({s.material.name for o in ob for s in o.material_slots}), [(o.name, tuple(round(q, 4) for q in Ui(o.matrix_world.translation))) for o in ks]))
            print('     alt:', '; '.join('%s(%s)' % (o['ad'], ' '.join('%.4f' % (q + 0) for q in Ui(o.matrix_world.translation))) for o in ob if o.parent))
            kot = [o.name for o in ob if any(abs(q - 1) > 1e-4 for q in o.matrix_world.to_scale())]
            if kot: print('     OLCEK HATASI', kot)
            for o in ob:
                if o['ad'].startswith('yuva_') and (Ui(o.matrix_world.translation) - Vector(SOZ[o['ad'][5:]])).length > 1e-5: print('     YUVA HATASI', o['ad'])
    if a[0] == 'cakis':
        for no in '123':
            var = {'1': ['anakart_1', 'anakart_2', 'islemci_1', 'sogutucu_1', 'sogutucu_2', 'bellek_1', 'bellek_2', 'ekrankarti_1', 'ekrankarti_2', 'disk_1', 'guckaynagi_1']}['1'] + (['ekrankarti_3'])
            temiz(); s = tak(no, var); ag = {k: agac(o) for k, o in s.items()}; ks = list(s)
            for i, p in enumerate(ks):
                mn, mx = sinir(s[p])
                if i and (mn.x < -.1035 or mx.x > .1035 or mn.y < .016 or mx.y > .455 or mn.z < -.2262 or mx.z > .2030): print('TASMA kasa', no, p, [round(q, 4) for q in (*mn, *mx)])
                for q in ks[i + 1:]:
                    if p.split('_')[0] == q.split('_')[0]: continue
                    c = ag[p][0].overlap(ag[q][0])
                    if c and (no == '1' or i == 0):
                        # her çakışan yüz çiftinin merkezleri: iç içe girme bölgesi
                        P = [sum((ag[p][1][j] for j in ag[p][2][x]), Vector()) / len(ag[p][2][x]) for x, _ in c]; Q = [sum((ag[q][1][j] for j in ag[q][2][y]), Vector()) / len(ag[q][2][y]) for _, y in c]
                        V = [v for _, y in c for v in (ag[q][1][j] for j in ag[q][2][y])]
                        print('CAKISMA kasa', no, p, q, len(c), 'q-yuz merkez min', [round(min(v[k] for v in Q), 4) for k in range(3)], 'max', [round(max(v[k] for v in Q), 4) for k in range(3)])
