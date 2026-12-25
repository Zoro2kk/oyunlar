using UnityEngine;
using System.IO;
using System.Collections.Generic;
using System.Linq;

public partial class Cafe : MonoBehaviour {
 [System.Serializable] public class Desk {
  public int room,x,z,wear,extra;
  public int[] parts=new int[7];
  public float left;
  [System.NonSerialized] public GameObject guest;
  public int Rate=>Mathf.Max(10,Market.Fee(parts)+extra);
 }
 [System.Serializable] public class State {
  public int money=2500,rep=20,day=1,capacity=2000,staff,ac;
  public float hour=9,dirt,temp=22,cost,crisis,job;
  public string eventName="";
  public bool[] rooms={true,false,false,false,false,false,false};
  public int[] stock={10,6,5};
  public List<Desk> desks=new List<Desk>{new Desk{x=-2,z=2}};
 }
 State s=new State();
 string[] rooms={"Giriş","Arka oda","Alt kat","Üst kat","2. üst kat","Yan dükkân","Çatı"};
 int[] prices={0,15000,45000,85000,175000,250000,350000};
 string[] food={"Su","Kola","Tost"};
 int[] buy={5,15,25},sell={15,35,65};
 string path=>Path.Combine(Application.persistentDataPath,"kasa-v1.json");
 Camera cam;
 GameObject furniture;
 int room,selected,model,tab,speed=1;
 float yaw,pitch,tick,save,arrival=2;
 bool menu,place,paused,muted;
 Vector2 scroll;
 string notice="Hoş geldin! B ile ikinci masanı kur.";
 AudioSource sound;
 int LoadW=>s.desks.Sum(d=>d.left>0?Market.Watts[d.parts[0]]:15)+s.ac*250+150;
 void Start(){
  if(!Application.isBatchMode && File.Exists(path) && !Read(path)){
   if(File.Exists(path+".bak")&&Read(path+".bak"))notice="Yedek kayıt açıldı";
   File.Move(path,path+".invalid-"+System.DateTime.UtcNow.Ticks);
  }
  cam=Camera.main;
  sound=gameObject.AddComponent<AudioSource>();
  var clip=AudioClip.Create("Kasa",3200,1,32000,false);
  var a=new float[3200];
  for(int i=0;i<a.Length;i++)a[i]=.08f*Mathf.Sin(i*.17f)*(1-i/3200f);
  clip.SetData(a,0); sound.clip=clip;
  Enter(0);
 }
 bool Read(string file){
  try{
   var t=JsonUtility.FromJson<State>(File.ReadAllText(file));
   if(t==null||t.desks==null||t.desks.Count==0||t.rooms.Length!=7||!t.rooms[0]||t.stock.Length!=3||
    t.desks.Any(d=>(d.x==0&&d.z==-3)||d.parts.Length!=7||d.parts.Any(n=>n<0||n>14)||d.room<0||d.room>6||!t.rooms[d.room]))throw new System.Exception();
   s=t;return true;
  }catch{notice="Kayıt okunamadı.";return false;}
 }
 void Save(string file){ if(Application.isBatchMode)return;
  Directory.CreateDirectory(Application.persistentDataPath);
  File.WriteAllText(file+".tmp",JsonUtility.ToJson(s,true));
  if(File.Exists(file))File.Replace(file+".tmp",file,file+".bak");else File.Move(file+".tmp",file);
 }
 void OnApplicationQuit(){if(cam)Save(path);}
 void OnDestroy(){Cursor.lockState=CursorLockMode.None;Cursor.visible=true;}
 void Enter(int n){
  room=n; yaw=pitch=0;
  cam.transform.SetPositionAndRotation(new Vector3(0,1.6f,-3.9f),Quaternion.identity);
  Rebuild();
 }
 GameObject Box(Transform parent,Vector3 p,float x,float y,float z,Color color){
  var o=GameObject.CreatePrimitive(PrimitiveType.Cube);
  o.transform.SetParent(parent,false);o.transform.localPosition=p;o.transform.localScale=new Vector3(x,y,z);
  var block=new MaterialPropertyBlock();block.SetColor("_Color",color);
  o.GetComponent<Renderer>().SetPropertyBlock(block);return o;
 }
 void Rebuild(){
  if(furniture)Destroy(furniture);
  furniture=new GameObject(rooms[room]);
  foreach(var d in s.desks.Where(v=>v.room==room)){
   var root=new GameObject("PC "+(s.desks.IndexOf(d)+1)).transform;
   root.SetParent(furniture.transform);root.position=new Vector3(d.x,0,d.z);
   Color C(int i)=>Color.HSVToRGB(.51f+d.parts[i]*.028f,.65f,.35f+d.parts[i]*.045f);
   Color dark=new Color(.09f,.1f,.16f);
   void B(float x,float y,float z,float w,float h,float l,Color c)=>Box(root,new Vector3(x,y,z),w,h,l,c);
   B(0,.76f,0,1.78f,.09f,.85f,C(6));
   foreach(float x in new[]{-.8f,.8f})B(x,.36f,0,.08f,.72f,.75f,dark);
   B(.65f,1.1f,.05f,.31f,.6f,.58f,dark);
   B(.65f,1.1f,-.25f,.25f,.48f,.025f,C(0));
   B(-.1f,1,.18f,.08f,.4f,.1f,dark);
   B(-.1f,1.28f,.18f,.68f+d.parts[1]*.025f,.44f,.08f,dark);
   B(-.1f,1.28f,.13f,.64f+d.parts[1]*.025f,.4f,.02f,C(1));
   B(-.15f,.83f,-.23f,.54f,.05f,.18f,C(2));B(.29f,.84f,-.23f,.09f,.07f,.14f,C(3));
   B(-.68f,.89f,0,.19f,.16f,.19f,C(4));
   B(0,.45f,-.85f,.55f,.11f,.5f,C(5));B(0,.23f,-.85f,.12f,.46f,.12f,dark);
   B(0,.85f,-1.09f,.55f,.86f,.09f,C(5));
   var g=new GameObject("Misafir").transform;g.SetParent(root,false);
   Box(g,new Vector3(0,.84f,-.8f),.43f,.7f,.33f,Color.HSVToRGB((s.desks.IndexOf(d)*.23f+.8f)%1,.7f,1));
   Box(g,new Vector3(0,1.32f,-.8f),.3f,.32f,.3f,new Color(.85f,.58f,.4f));
   d.guest=g.gameObject;g.gameObject.SetActive(d.left>0);
  }
 }
 void Cash(int n,string reason){
  s.money+=n;notice=reason+"   "+n.ToString("+#;-#;0")+" TL";if(!muted)sound.Play();
 }
 void Step(float dt){
  s.hour+=dt/60;s.job-=dt;s.crisis-=dt;arrival-=dt;
  int busy=s.desks.Count(d=>d.left>0);
  s.cost+=250f*s.staff*dt/720+LoadW*.004f*dt/60;
  s.dirt=Mathf.Clamp(s.dirt+(busy*.012f-s.staff*.08f)*dt,0,100);
  s.temp=Mathf.Lerp(s.temp,Mathf.Max(21,21+LoadW*.0018f-s.ac*6),dt*.03f);
  if(s.hour>=21){
   int due=Mathf.CeilToInt(s.cost)+(s.day>3?120:0);
   Cash(-Mathf.Min(s.money,due),"Gün sonu giderleri");s.cost=0;s.hour=9;s.day++;
   foreach(var d in s.desks)d.left=0;
   if(s.day%3==0){s.eventName=new[]{"Kesinti","Rakip indirimi","Denetim"}[Random.Range(0,3)];s.crisis=35;
    if(s.eventName=="Denetim"&&s.dirt>50)s.rep=Mathf.Max(0,s.rep-10);}
  }
  if(LoadW>s.capacity&&s.ac>0){s.ac--;notice="Aşırı yük nedeniyle klima kapandı";}
  if(LoadW>s.capacity){s.eventName="Sigorta";s.crisis=10;foreach(var d in s.desks)d.left=0;}
  foreach(var d in s.desks){
   if(d.left>0)d.left-=dt;
   if(d.guest)d.guest.SetActive(d.left>0);
  }
  if(arrival>0)return;
  arrival=Random.Range(4,10)*(s.crisis>0&&s.eventName=="Rakip indirimi"?3:1);
  if(s.crisis>0&&(s.eventName=="Kesinti"||s.eventName=="Sigorta"))return;
  var seat=s.desks.Where(d=>d.left<=0&&d.wear<100&&d.Rate<=Market.Fee(d.parts)+Random.Range(0,41)
    &&LoadW+Market.Watts[d.parts[0]]-15<=s.capacity).OrderByDescending(d=>d.Rate).FirstOrDefault();
  if(seat==null)return;
  int hours= Mathf.Min(Mathf.FloorToInt(21-s.hour),Random.Range(1,4));if(hours<1)return;
  seat.left=hours*60;seat.wear+=4;
  int product=Random.Range(0,3);bool served=s.stock[product]>0;
  if(served)s.stock[product]--;
  s.rep=Mathf.Max(0,s.rep+(served&&s.temp<29&&s.dirt<60?2:-1));
  Cash(hours*seat.Rate+(served?sell[product]:0),"PC "+(s.desks.IndexOf(seat)+1)+" • "+hours+" sa • "+food[product]+(served?"":" tükendi"));
 }
 Vector3 Target(){
  var f=cam.transform.forward;f.y=0;var p=cam.transform.position+f.normalized*2.6f;
  return new Vector3(Mathf.Round(p.x),0,Mathf.Round(p.z));
 }
 bool Free(Vector3 p)=>!(p.x==0&&p.z==-3)&&Mathf.Abs(p.x)<=4&&p.z>=-3&&p.z<=4&&!s.desks.Any(d=>d.room==room&&Mathf.Abs(d.x-p.x)<2&&Mathf.Abs(d.z-p.z)<2);
 void Update(){
  if(Input.GetKeyDown(KeyCode.Escape)){if(menu||place)menu=place=false;else paused=!paused;}
  if(Input.GetKeyDown(KeyCode.Tab)&&!paused){menu=!menu;place=false;}
  Cursor.lockState=menu||paused?CursorLockMode.None:CursorLockMode.Locked;Cursor.visible=menu||paused;
  if(paused)return;
  tick+=Time.deltaTime*speed;
  while(tick>=.25f){Step(.25f);tick-=.25f;}
  save+=Time.deltaTime;if(save>=60||Input.GetKeyDown(KeyCode.F5)){Save(path);save=0;}
  if(menu)return;
  yaw+=Input.GetAxis("Mouse X")*2;pitch=Mathf.Clamp(pitch-Input.GetAxis("Mouse Y")*2,-80,80);
  cam.transform.rotation=Quaternion.Euler(pitch,yaw,0);
  var pos=cam.transform.position+Quaternion.Euler(0,yaw,0)*new Vector3(Input.GetAxisRaw("Horizontal"),0,Input.GetAxisRaw("Vertical")).normalized*Time.deltaTime*4;
  pos.x=Mathf.Clamp(pos.x,-4.7f,4.7f);pos.z=Mathf.Clamp(pos.z,-4.7f,4.7f);
  if(!s.desks.Any(d=>d.room==room&&Mathf.Abs(d.x-pos.x)<1&&pos.z>d.z-1.25f&&pos.z<d.z+.56f))cam.transform.position=pos;
  if(Input.GetKeyDown(KeyCode.B))place=!place;
  if(Input.GetKeyDown(KeyCode.E)){
   var p=Target();
   if(place){
    if(Free(p)&&s.money>=1775&&LoadW+15<=s.capacity){s.desks.Add(new Desk{room=room,x=(int)p.x,z=(int)p.z});Cash(-1775,"Yeni masa");Rebuild();place=false;}
   }else{menu=true;tab=0;selected=s.desks.FindIndex(d=>d.room==room);if(selected<0){selected=0;tab=2;}}
  }
 }
}



