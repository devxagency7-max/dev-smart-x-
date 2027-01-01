import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,time,watch as W
out=sys.argv[sys.argv.index("--")+1]; which=sys.argv[sys.argv.index("--")+2].split(",")
W.reset(); W.build("gold"); cam=W.studio(1000,750,40)
S={"front":(0,(0,-4.4,12.5),(0,0,-.1),70),"q":(0,(-6,-8.5,7.5),(0,-.1,-.5),70),"ex":(1,(-13,-16,7),(0,0,-.1),52),"macro":(0,(-.9,-3.6,3.1),(0,-.55,.1),60)}
for k in which:
    e,l,t,f=S[k]; W.pose(e); W.aim(cam,l,t,f,fstop=.35 if k=="macro" else None,focus=(0,-.74,.1)); s=time.time(); bpy.context.scene.render.filepath=f"{out}/look-{k}.png"; bpy.ops.render.render(write_still=True); print("T",k,round(time.time()-s,1))
print("tris",sum(len(o.data.polygons) for o in bpy.data.objects if o.type=="MESH"))
