// Pencereden giren ışığın havada görünen hali: güneş yönüne uzatılan yumuşak düzlemler
Shader "Kafe/GunIsini"
{
    Properties { _Renk("Renk", Color) = (1,.9,.7,1) _Yon("Yon", Vector) = (-1,-.6,0,0) _Boy("Boy", Float) = 3 }
    SubShader
    {
        Tags { "RenderType"="Transparent" "RenderPipeline"="UniversalPipeline" "Queue"="Transparent" }
        Pass
        {
            Tags { "LightMode"="UniversalForward" } Blend One One ZWrite Off Cull Off
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            CBUFFER_START(UnityPerMaterial)
            float4 _Renk, _Yon; float _Boy;
            CBUFFER_END
            struct A { float4 p : POSITION; float2 uv : TEXCOORD0; };
            struct V { float4 p : SV_POSITION; float2 uv : TEXCOORD0; float3 w : TEXCOORD1; };
            V vert(A i) { V o; o.w = TransformObjectToWorld(i.p.xyz) + normalize(_Yon.xyz) * _Boy * i.uv.x; o.p = TransformWorldToHClip(o.w); o.uv = i.uv; return o; }
            half4 frag(V i) : SV_Target
            {
                float3 n = normalize(cross(normalize(_Yon.xyz), float3(0,1,0))), b = i.w - _WorldSpaceCameraPos; float uz = length(b);
                float yuz = saturate(abs(dot(n, b / uz)) * 1.6);                                   // düzleme yandan bakınca çizgi görünmesin
                float kenar = smoothstep(0, .22, i.uv.y) * smoothstep(0, .22, 1 - i.uv.y);
                float g = pow(saturate(1 - i.uv.x), 1.4) * smoothstep(0, .06, i.uv.x) * kenar * yuz * saturate(uz - .4) * step(.02, i.w.y);
                return half4(_Renk.rgb * g, 0);
            }
            ENDHLSL
        }
    }
}
