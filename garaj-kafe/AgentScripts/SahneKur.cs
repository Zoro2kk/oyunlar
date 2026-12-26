using System; using System.Collections.Generic; using Kafe.Dunya; using Kafe.Ortak; using UnityEditor; using UnityEditor.SceneManagement; using UnityEngine; using UnityEngine.Rendering; using UnityEngine.Rendering.Universal;
public static class SahneKur
{
    const string MalzemeK = "Assets/Dunya/Resources/DunyaMalzeme";
    static Material M(string ad, string shader)
    {
        string yol = MalzemeK + "/" + ad + ".mat"; var m = AssetDatabase.LoadAssetAtPath<Material>(yol); var s = Shader.Find(shader); if (s == null) throw new Exception("shader yok " + shader);
        if (m == null) { m = new Material(s); AssetDatabase.CreateAsset(m, yol); } m.shader = s; return m;
    }
    static void Saydam(Material m, bool ekle)
    {
        m.SetFloat("_Surface", 1); m.SetFloat("_Blend", ekle ? 2 : 0); m.SetFloat("_ZWrite", 0); m.SetFloat("_SrcBlend", (float)BlendMode.SrcAlpha); m.SetFloat("_DstBlend", (float)(ekle ? BlendMode.One : BlendMode.OneMinusSrcAlpha));
        m.SetFloat("_SrcBlendAlpha", 1); m.SetFloat("_DstBlendAlpha", (float)BlendMode.OneMinusSrcAlpha); m.SetOverrideTag("RenderType", "Transparent"); m.EnableKeyword("_SURFACE_TYPE_TRANSPARENT"); m.renderQueue = 3000; m.SetShaderPassEnabled("ShadowCaster", false); m.SetShaderPassEnabled("DepthOnly", false); EditorUtility.SetDirty(m);
    }
    public static string Hepsi()
    {
        if (!AssetDatabase.IsValidFolder(MalzemeK)) AssetDatabase.CreateFolder("Assets/Dunya/Resources", "DunyaMalzeme");
        var d = M("Duz", "Universal Render Pipeline/Lit"); d.SetFloat("_Smoothness", .3f); d.EnableKeyword("_EMISSION"); d.SetColor("_EmissionColor", Color.black); d.globalIlluminationFlags = MaterialGlobalIlluminationFlags.RealtimeIndirectEmission | MaterialGlobalIlluminationFlags.RealtimeDirectEmission; EditorUtility.SetDirty(d);
        Saydam(M("Hayalet", "Universal Render Pipeline/Unlit"), false);
        var toz = M("Toz", "Universal Render Pipeline/Particles/Unlit"); Saydam(toz, false); string dy = MalzemeK + "/TozDoku.asset"; var t = AssetDatabase.LoadAssetAtPath<Texture2D>(dy);
        if (t == null) { t = new Texture2D(32, 32, TextureFormat.RGBA32, true); for (int i = 0; i < 1024; i++) { float r = new Vector2(i % 32 - 15.5f, i / 32 - 15.5f).magnitude / 16; t.SetPixel(i % 32, i / 32, new Color(1, 1, 1, Mathf.Clamp01(1 - r) * Mathf.Clamp01(1 - r))); } t.Apply(); AssetDatabase.CreateAsset(t, dy); }
        toz.SetTexture("_BaseMap", t);

        string py = "Assets/Settings/GarajProfil.asset"; AssetDatabase.DeleteAsset(py); var p = ScriptableObject.CreateInstance<VolumeProfile>(); AssetDatabase.CreateAsset(p, py);
        T Ekle<T>() where T : VolumeComponent { var c = p.Add<T>(false); c.name = typeof(T).Name; AssetDatabase.AddObjectToAsset(c, p); return c; }
        var tm = Ekle<Tonemapping>(); tm.mode.Override(TonemappingMode.Neutral);
        var bl = Ekle<Bloom>(); bl.threshold.Override(1.1f); bl.intensity.Override(.35f); bl.scatter.Override(.6f); bl.highQualityFiltering.Override(false);
        var ca = Ekle<ColorAdjustments>(); ca.postExposure.Override(.35f); ca.contrast.Override(8); ca.saturation.Override(2); ca.colorFilter.Override(Color.white);
        var wb = Ekle<WhiteBalance>(); wb.temperature.Override(5); var vg = Ekle<Vignette>(); vg.intensity.Override(.18f); vg.smoothness.Override(.5f); EditorUtility.SetDirty(p);

        var rp = AssetDatabase.LoadAssetAtPath<UniversalRenderPipelineAsset>("Assets/Settings/PC_RPAsset.asset"); var so = new SerializedObject(rp);
        so.FindProperty("m_MSAA").intValue = 4; so.FindProperty("m_RequireOpaqueTexture").boolValue = false; so.FindProperty("m_ShadowDistance").floatValue = 20; so.FindProperty("m_ShadowCascadeCount").intValue = 2; so.FindProperty("m_SoftShadowQuality").intValue = 2; so.ApplyModifiedPropertiesWithoutUndo();
        var rd = AssetDatabase.LoadAssetAtPath<UniversalRendererData>("Assets/Settings/PC_Renderer.asset");
        foreach (var f in rd.rendererFeatures) if (f is ScreenSpaceAmbientOcclusion) { var s = new SerializedObject(f); s.FindProperty("m_Settings.Intensity").floatValue = 1.1f; s.FindProperty("m_Settings.Radius").floatValue = .28f; s.FindProperty("m_Settings.DirectLightingStrength").floatValue = .3f; s.FindProperty("m_Settings.Samples").intValue = 1; s.FindProperty("m_Settings.Falloff").floatValue = 30; s.ApplyModifiedPropertiesWithoutUndo(); }

        var sahne = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
        new GameObject("OyunYonetici").AddComponent<OyunYonetici>();
        var dn = new GameObject("Dunya"); var dk = dn.AddComponent<DunyaKurucu>(); dk.ses = dn.AddComponent<Ses>(); dk.isik = dn.AddComponent<Isik>();
        var hv = new GameObject("GoruntuAyari").AddComponent<Volume>(); hv.isGlobal = true; hv.sharedProfile = p; dk.isik.hacim = hv;
        var oy = new GameObject("Oyuncu"); var cc = oy.AddComponent<CharacterController>(); cc.height = 1.75f; cc.radius = .24f; cc.center = new Vector3(0, .9f, 0); cc.stepOffset = .15f; cc.skinWidth = .02f; var oc = oy.AddComponent<Oyuncu>(); dk.oyuncu = oc; oy.layer = 2;
        var kg = new GameObject("Kamera") { tag = "MainCamera" }; kg.transform.SetParent(oy.transform, false); kg.transform.localPosition = new Vector3(0, 1.64f, 0); var kam = kg.AddComponent<Camera>(); kg.AddComponent<AudioListener>(); kam.nearClipPlane = .04f; kam.farClipPlane = 60; kam.fieldOfView = 65; kam.clearFlags = CameraClearFlags.SolidColor; kam.backgroundColor = Color.black; oc.kamera = kam;
        var ek = kam.GetUniversalAdditionalCameraData(); ek.renderPostProcessing = true; ek.antialiasing = AntialiasingMode.None; ek.dithering = true;
        var tip = Type.GetType("Kafe.Arayuz.ArayuzKoku, Kafe.Arayuz"); if (tip != null) new GameObject("Arayuz").AddComponent(tip);
        RenderSettings.ambientMode = AmbientMode.Trilight; RenderSettings.skybox = null; 
        EditorSceneManager.SaveScene(sahne, "Assets/Sahne/Oyun.unity");
        EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene("Assets/Sahne/Oyun.unity", true) };
        AssetDatabase.SaveAssets(); return "kuruldu, arayuz " + (tip != null);
    }
}
