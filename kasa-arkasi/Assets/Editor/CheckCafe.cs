using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
public static class CheckCafe {
 [InitializeOnLoadMethod] static void Resume(){
  if(SessionState.GetBool("KasaTest",false)) EditorApplication.update+=Check;
 }
 public static void Run(){ if(!Application.isBatchMode)return;
  EditorSceneManager.OpenScene("Assets/Kafe.unity");
  SessionState.SetBool("KasaTest",true);
  EditorApplication.EnterPlaymode();
 }
 static void Check(){
  if(!EditorApplication.isPlaying||Time.time<5)return;
  SessionState.SetBool("KasaTest",false);
  bool pass=GameObject.Find("PC 1")&&GameObject.Find("Misafir")&&Camera.main;
  var cafe=Camera.main.GetComponent<Cafe>();
  var free=typeof(Cafe).GetMethod("Free",System.Reflection.BindingFlags.Instance|System.Reflection.BindingFlags.NonPublic);
  pass &= !(bool)free.Invoke(cafe,new object[]{new Vector3(0,0,-3)});
  pass &= JsonUtility.FromJson<Cafe.State>(JsonUtility.ToJson(new Cafe.State())).desks[0].Rate==50;
  Debug.Log("CAFE_PLAY="+pass);
  EditorApplication.Exit(pass?0:1);
 }
}

