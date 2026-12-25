using UnityEngine;
using System.IO;
using System.Linq;
public partial class Cafe {
 bool Btn(string t)=>GUILayout.Button(t,GUILayout.Height(31));
 void OnGUI(){
  float scale=Mathf.Min(Screen.width/960f,Screen.height/540f);
  GUI.matrix=Matrix4x4.Scale(Vector3.one*scale);
  float w=Screen.width/scale,h=Screen.height/scale;
  GUI.backgroundColor=new Color(.14f,.23f,.39f);
  var title=new GUIStyle(GUI.skin.box){fontSize=17,alignment=TextAnchor.MiddleCenter};
  title.normal.textColor=new Color(.45f,1,1);
  GUI.Box(new Rect(10,10,w-20,41),$"KASA ARKASI     /     {rooms[room]}      •      {s.money:N0} TL      •      Gün {s.day}   {(int)s.hour:00}:{(int)(s.hour*60)%60:00}      •      {s.desks.Count(d=>d.left>0)}/{s.desks.Count} dolu      •      İtibar {s.rep}      •      {speed}x",title);
  GUI.Box(new Rect(10,h-68,w-20,58),notice+"\n"+(s.crisis>0?s.eventName+"   ":"")+$"{LoadW}/{s.capacity} W    •    {s.temp:0} °C    •    Temizlik %{100-s.dirt:0}      |      B  Kurulum     E  İşlem     Tab  Yönetim     F5  Kaydet     Esc  Duraklat",title);
  if(paused){GUI.Box(new Rect(w/2-160,h/2-30,320,60),"DURAKLATILDI   /   Esc",title);return;}
  if(!menu){
   GUI.Label(new Rect(w/2,h/2,20,20),"+");
   if(place){
    var p=Target();var v=cam.WorldToScreenPoint(p+Vector3.up*.8f)/scale;
    GUI.contentColor=Free(p)&&s.money>=1775?Color.green:Color.red;
    GUI.Box(new Rect(v.x-110,h-v.y-20,220,40),!Free(p)?"Yer uygun değil":LoadW+15>s.capacity?"Tesisat yetersiz":s.money<1775?"Bakiye yetersiz":"E  •  Yeni set   1.775 TL");
   }
   return;
  }
  GUILayout.BeginArea(new Rect(w/2-370,57,740,h-131),GUI.skin.window);
  tab=GUILayout.Toolbar(tab,new[]{"MASALAR","BÜFE","KATLAR","İŞLETME","KAYIT"},GUILayout.Height(32));
  scroll=GUILayout.BeginScrollView(scroll);
  if(tab==0){
   selected=GUILayout.SelectionGrid(selected,s.desks.Select((d,i)=>"PC "+(i+1)+(d.left>0?" • Dolu":" • Boş")).ToArray(),6);
   var d=s.desks[selected];
   GUILayout.Label($"{rooms[d.room]}    •    {d.Rate} TL/sa    •    Öneri {Market.Fee(d.parts)} TL    •    Yıpranma %{d.wear}    •    Kalan {Mathf.Max(0,d.left):0} dk");
   GUILayout.BeginHorizontal();
   if(Btn("−10 TL"))d.extra=Mathf.Max(10-Market.Fee(d.parts),d.extra-10);
   if(Btn("+10 TL"))d.extra+=10;
   if(Btn("Ücretsiz bakım"))d.wear=0;
   GUILayout.EndHorizontal();
   model=(int)GUILayout.HorizontalSlider(model,0,14);
   GUILayout.Label("Model "+(model+1)+" / 15   •   Yükseltmek için kaydır");
   for(int i=0;i<7;i++){
    var preview=(int[])d.parts.Clone();preview[i]=model;
    int cost=Market.Price[i,model]-Market.Price[i,d.parts[i]]*7/10;
    GUI.enabled=model>d.parts[i]&&s.money>=cost&&d.left<=0;
    if(Btn(Market.Types[i]+"   /   "+Market.Model(i,d.parts[i])+"   →   "+Market.Model(i,model)+"     "+(model>d.parts[i]?cost+" TL  /  Öneri "+Market.Fee(preview)+" TL/sa":""))){
     Cash(-cost,"Yükseltme");d.parts[i]=model;Rebuild();
    }
    GUI.enabled=true;
   }
  }
  if(tab==1)for(int i=0;i<3;i++){
   GUI.enabled=s.money>=buy[i]*5;
   if(Btn(food[i]+"    Stok "+s.stock[i]+"    Satış "+sell[i]+" TL    /    5 adet al  "+buy[i]*5+" TL")){
    s.stock[i]+=5;Cash(-buy[i]*5,food[i]);}
   GUI.enabled=true;
  }
  if(tab==2)for(int i=0;i<rooms.Length;i++){
   GUI.enabled=s.rooms[i]||s.money>=prices[i];
   if(Btn(rooms[i]+(s.rooms[i]?"   •   Git":"   •   Aç   "+prices[i]+" TL"))){
    if(!s.rooms[i]){Cash(-prices[i],rooms[i]);s.rooms[i]=true;}
    Enter(i);menu=false;
   }
   GUI.enabled=true;
  }
  if(tab==3){
   if(Btn("Zaman   "+speed+"x"))speed=speed==4?1:speed*2;
   if(Btn("Temizlik yap"))s.dirt=0;
   if(Btn("Ses   "+(muted?"Kapalı":"Açık")))muted=!muted;
   GUI.enabled=LoadW+250<=s.capacity;
   if(Btn("Klima   1.500 TL")&&s.money>=1500){s.ac++;Cash(-1500,"Klima");}
   GUI.enabled=true;
   if(Btn("Tesisat +3.000 W    4.000 TL")&&s.money>=4000){s.capacity+=3000;Cash(-4000,"Tesisat");}
   if(Btn("Temizlik personeli   "+s.staff+"   •   "+(s.staff>0?"Vardiyayı kapat":"İşe al 250 TL/gün")))s.staff=1-s.staff;
   if(Btn(s.job>0?"Yeni iş için "+Mathf.CeilToInt(s.job)+" dk":"Kargo işi   +400 TL")&&s.job<=0){Cash(400,"Kargo");s.job=180;}
  }
  if(tab==4){
   var file=Path.Combine(Application.persistentDataPath,"aktar.json");
   GUILayout.Label(file);
   if(Btn("Kaydet")){Save(path);notice="Kaydedildi";}
   if(Btn("JSON dışa aktar")){Save(file);notice="Dosya oluşturuldu";}
   GUI.enabled=File.Exists(file);
   if(Btn("JSON içe aktar • mevcut oyunu değiştir")){Read(file);selected=0;Enter(0);}
   GUI.enabled=true;
  }
  GUILayout.EndScrollView();GUILayout.EndArea();
 }
}


