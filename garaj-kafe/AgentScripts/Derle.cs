using System.IO; using System.Linq; using UnityEngine; using UnityEditor; using UnityEditor.Build; using UnityEditor.Build.Reporting;

/// Windows sürümünü Build/GarajKafe altına çıkarır: unity command script run --file AgentScripts/Derle.cs --entry Derle.Windows
public static class Derle
{
    public const string Klasor = "Build/GarajKafe";

    public static string Ayarla()
    {
        PlayerSettings.companyName = "SamurayJax"; PlayerSettings.productName = "Garaj Kafe";
        PlayerSettings.runInBackground = true;
        PlayerSettings.defaultIsNativeResolution = true; PlayerSettings.fullScreenMode = FullScreenMode.FullScreenWindow; PlayerSettings.resizableWindow = true;
        PlayerSettings.SetScriptingBackend(NamedBuildTarget.Standalone, ScriptingImplementation.IL2CPP);
        PlayerSettings.SetManagedStrippingLevel(NamedBuildTarget.Standalone, ManagedStrippingLevel.Low);
        var simge = AssetDatabase.LoadAssetAtPath<Texture2D>("Assets/Sahne/simge.png");
        if (simge) PlayerSettings.SetIcons(NamedBuildTarget.Unknown, new[] { simge }, IconKind.Any);
        // 6.7'de kod adı yok: donanım istatistiği ayar dosyasından kapanır
        var ps = new SerializedObject(AssetDatabase.LoadAllAssetsAtPath("ProjectSettings/ProjectSettings.asset")[0]); var an = ps.FindProperty("submitAnalytics");
        if (an != null && an.boolValue) { an.boolValue = false; ps.ApplyModifiedPropertiesWithoutUndo(); }
        AssetDatabase.SaveAssets();
        return $"{PlayerSettings.productName} {PlayerSettings.bundleVersion}, simge {simge != null}";
    }

    /// Ölçüm derlemesi: aynı oyun, yalnız ekran kartı süresi de okunabilsin. Build/Olcum altına, sonra ayar geri alınır.
    public static string Olcum()
    {
        PlayerSettings.enableFrameTimingStats = true;
        try { return Cikar("Build/Olcum"); } finally { PlayerSettings.enableFrameTimingStats = false; AssetDatabase.SaveAssets(); }
    }

    public static string Windows() => Cikar(Klasor);
    static string Cikar(string klasor)
    {
        Ayarla(); Directory.CreateDirectory(klasor);
        var r = BuildPipeline.BuildPlayer(new BuildPlayerOptions
        {
            scenes = EditorBuildSettings.scenes.Where(s => s.enabled).Select(s => s.path).ToArray(),
            locationPathName = klasor + "/Garaj Kafe.exe", target = BuildTarget.StandaloneWindows64, options = BuildOptions.None,
        }).summary;
        return $"{r.result}, {r.totalErrors} hata, {r.totalWarnings} uyarı, {r.totalSize / 1048576} MB, {r.totalTime.TotalSeconds:F0} sn";
    }
}
