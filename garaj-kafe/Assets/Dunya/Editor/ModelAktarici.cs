using System.IO;
using UnityEditor;
using UnityEditor.AssetImporters;
using UnityEngine;

namespace Kafe.Dunya.Editor
{
    /// Resources/Modeller içindeki FBX ve dokuları MODELLER.md kuralına göre URP Lit'e çevirir.
    public sealed class ModelAktarici : AssetPostprocessor
    {
        const string Klasor = "Assets/Resources/Modeller/", DokuKlasoru = Klasor + "Doku/";
        bool Bizim => assetPath.StartsWith(Klasor);

        public override uint GetVersion() => 10;
        public override int GetPostprocessOrder() => 100;   // URP'nin kendi FBX malzeme çeviricisinden sonra

        void OnPreprocessModel()
        {
            if (!Bizim) return;
            var m = (ModelImporter)assetImporter;
            m.globalScale = 1f; m.useFileScale = true; m.bakeAxisConversion = false;
            m.importCameras = false; m.importLights = false; m.importAnimation = false; m.animationType = ModelImporterAnimationType.None;
            m.preserveHierarchy = true; m.sortHierarchyByName = false; m.isReadable = assetPath.Contains("/ekran_") || assetPath.Contains("kisisel_masa");   // ekran yüzeyinin eğimi oyunda ölçülür
            m.importNormals = ModelImporterNormals.Import; m.importTangents = ModelImporterTangents.CalculateMikk;
            m.materialImportMode = ModelImporterMaterialImportMode.ImportViaMaterialDescription;
            m.materialLocation = ModelImporterMaterialLocation.InPrefab;
        }

        void OnPreprocessTexture()
        {
            if (!assetPath.StartsWith(DokuKlasoru)) return;
            var t = (TextureImporter)assetImporter; string ad = Path.GetFileNameWithoutExtension(assetPath);
            t.maxTextureSize = 1024; t.mipmapEnabled = true; t.anisoLevel = 8; t.wrapMode = TextureWrapMode.Repeat;
            t.textureType = ad.EndsWith("_normal") ? TextureImporterType.NormalMap : TextureImporterType.Default;
            t.sRGBTexture = !(ad.EndsWith("_normal") || ad.EndsWith("_maske"));
            t.textureCompression = TextureImporterCompression.CompressedHQ;
        }

        void OnPreprocessMaterialDescription(MaterialDescription a, Material m, AnimationClip[] k)
        {
            if (!Bizim) return;
            Color renk = Color.white; float metalik = 0f, puruzsuz = 0.35f;
            if (a.TryGetProperty("DiffuseColor", out Vector4 d)) renk = new Color(d.x, d.y, d.z).gamma;   // FBX doğrusal renk verir, malzeme sRGB bekler
            if (a.TryGetProperty("ReflectionFactor", out float r)) metalik = r;
            if (a.TryGetProperty("ShininessExponent", out float s) || a.TryGetProperty("Shininess", out s)) puruzsuz = Mathf.Clamp01(Mathf.Sqrt(s) / 10f);   // Blender: (1-pürüz)^2 * 100
            float saydam = 1f;
            if (a.TryGetProperty("Opacity", out float o)) saydam = o;
            else if (a.TryGetProperty("TransparencyFactor", out float tf)) saydam = 1f - tf;

            m.shader = Shader.Find("Universal Render Pipeline/Lit");
            string ad = a.materialName;
            var renkD = Doku(ad + "_renk"); var normalD = Doku(ad + "_normal"); var maskeD = Doku(ad + "_maske");
            m.SetTexture("_BaseMap", renkD); m.SetColor("_BaseColor", renkD != null ? Color.white : renk);
            m.SetFloat("_Metallic", metalik); m.SetFloat("_Smoothness", puruzsuz);
            if (normalD != null) { m.SetTexture("_BumpMap", normalD); m.EnableKeyword("_NORMALMAP"); } else m.DisableKeyword("_NORMALMAP");
            if (maskeD != null)
            {
                m.SetTexture("_MetallicGlossMap", maskeD); m.EnableKeyword("_METALLICSPECGLOSSMAP"); m.SetFloat("_Smoothness", 1f);
                m.SetTexture("_OcclusionMap", maskeD); m.SetFloat("_OcclusionStrength", 1f); m.EnableKeyword("_OCCLUSIONMAP");
            }
            if (ad.EndsWith("_isik"))
            {
                Color isik = renk;
                if (a.TryGetProperty("EmissiveColor", out Vector4 e) && e.x + e.y + e.z > 0.01f) isik = new Color(e.x, e.y, e.z);
                float tepe = Mathf.Max(isik.r, isik.g, isik.b, 0.01f);
                m.EnableKeyword("_EMISSION"); m.globalIlluminationFlags = MaterialGlobalIlluminationFlags.RealtimeIndirectEmission | MaterialGlobalIlluminationFlags.RealtimeDirectEmission;
                m.SetColor("_EmissionColor", isik / tepe * 2.2f); if (renkD != null) m.SetTexture("_EmissionMap", renkD);
            }
            else { m.DisableKeyword("_EMISSION"); m.SetColor("_EmissionColor", Color.black); m.SetTexture("_EmissionMap", null); }
            bool cam = saydam < 0.95f || ad == "cam" || ad.StartsWith("cam_") || ad.EndsWith("_cam");
            if (cam)
            {
                var c = m.GetColor("_BaseColor"); c.a = saydam < 0.95f ? Mathf.Clamp(saydam, 0.08f, 0.6f) : 0.18f; m.SetColor("_BaseColor", c);
                m.SetFloat("_Surface", 1); m.SetFloat("_Blend", 0); m.SetFloat("_ZWrite", 0); m.SetFloat("_Smoothness", 0.92f);
                m.SetFloat("_SrcBlend", (float)UnityEngine.Rendering.BlendMode.SrcAlpha); m.SetFloat("_DstBlend", (float)UnityEngine.Rendering.BlendMode.OneMinusSrcAlpha);
                m.SetFloat("_SrcBlendAlpha", 1); m.SetFloat("_DstBlendAlpha", (float)UnityEngine.Rendering.BlendMode.OneMinusSrcAlpha);
                m.SetOverrideTag("RenderType", "Transparent"); m.EnableKeyword("_SURFACE_TYPE_TRANSPARENT"); m.renderQueue = 3000;
                m.SetShaderPassEnabled("ShadowCaster", false); m.SetShaderPassEnabled("DepthOnly", false);
            }
        }

        Texture2D Doku(string ad)
        {
            string yol = DokuKlasoru + ad + ".png";
            context.DependsOnArtifact(yol);
            return AssetDatabase.LoadAssetAtPath<Texture2D>(yol);
        }
    }
}
