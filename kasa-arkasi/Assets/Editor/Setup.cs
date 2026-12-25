using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using System.Linq;
public static class Setup {
 public static void Create(){
  var scene=EditorSceneManager.NewScene(NewSceneSetup.DefaultGameObjects);
  var cam=Camera.main;
  cam.transform.position=new Vector3(0,1.6f,-3.9f);
  cam.gameObject.AddComponent<Cafe>();
  RenderSettings.ambientMode=UnityEngine.Rendering.AmbientMode.Flat;
  RenderSettings.ambientLight=new Color(.68f,.71f,.86f);
  Object.FindFirstObjectByType<Light>().shadows=LightShadows.None;
  Material Mat(string name,Color c,bool glow=false){
   var m=new Material(Shader.Find("Standard"));m.color=c;
   if(glow){m.EnableKeyword("_EMISSION");m.SetColor("_EmissionColor",c);}
   AssetDatabase.CreateAsset(m,"Assets/"+name+".mat");return m;
  }
  var wall=Mat("Gece",new Color(.105f,.12f,.2f));
  var floor=Mat("Beton",new Color(.25f,.26f,.32f));
  var pink=Mat("Orkide",new Color(.7f,.1f,.95f),true);
  var blue=Mat("Buz",new Color(.03f,.8f,.93f),true);
  void Block(float x,float y,float z,float w,float h,float l,Material m){
   var o=GameObject.CreatePrimitive(PrimitiveType.Cube);o.name=m.name;
   o.transform.position=new Vector3(x,y,z);o.transform.localScale=new Vector3(w,h,l);
   o.GetComponent<Renderer>().sharedMaterial=m;
  }
  Block(0,-.1f,0,10,.2f,10,floor);Block(0,3.6f,0,10,.2f,10,wall);
  foreach(int k in new[]{-1,1}){
   Block(5*k,1.75f,0,.1f,3.5f,10,wall);Block(0,1.75f,5*k,10,3.5f,.1f,wall);
   Block(4.92f*k,2.55f,0,.09f,.05f,10,pink);Block(0,2.55f,4.92f*k,10,.05f,.09f,blue);
   for(int i=-4;i<=4;i+=2)Block(k*2,3.45f,i,2.5f,.04f,.09f,i%4==0?blue:pink);
  }
  for(int i=-4;i<=4;i++){
   Block(i,.001f,0,.012f,.002f,10,wall);Block(0,.001f,i,10,.002f,.012f,wall);
  }
  var sign=new GameObject("Tabela").AddComponent<TextMesh>();
  sign.text="K A S A    /    A R K A S I";sign.fontSize=96;sign.characterSize=.033f;
  sign.anchor=TextAnchor.MiddleCenter;sign.transform.position=new Vector3(0,2.94f,4.85f);
  sign.color=Color.cyan;
  PlayerSettings.companyName="KasaArkasi";PlayerSettings.productName="Kasa Arkasi";
  EditorSceneManager.SaveScene(scene,"Assets/Kafe.unity");
  EditorBuildSettings.scenes=new[]{new EditorBuildSettingsScene("Assets/Kafe.unity",true)};
  AssetDatabase.SaveAssets();
  int total=Enumerable.Range(0,7).Sum(i=>Market.Price[i,0]);
  if(total!=1775||new Cafe.Desk().Rate!=50||Market.Fee(Enumerable.Repeat(14,7).ToArray())!=1000)throw new System.Exception("Fiyat testi");
  Debug.Log("KASA_OK "+total);
 }
}
