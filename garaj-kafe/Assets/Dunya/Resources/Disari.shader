// Pencereden görünen mahalle: gök geçişi, bina siluetleri, gece yanan pencereler.
Shader "Kafe/Disari"
{
    Properties { _Ust("Ust", Color) = (.3,.5,.9,1) _Alt("Alt", Color) = (.9,.8,.7,1) _Bina("Bina", Color) = (.6,.5,.45,1) _Gece("Gece", Float) = 0 }
    SubShader
    {
        Tags { "RenderType"="Opaque" "RenderPipeline"="UniversalPipeline" }
        Pass
        {
            Tags { "LightMode"="UniversalForward" }
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            CBUFFER_START(UnityPerMaterial)
            float4 _Ust, _Alt, _Bina; float _Gece;
            CBUFFER_END
            struct A { float4 p : POSITION; float2 uv : TEXCOORD0; };
            struct V { float4 p : SV_POSITION; float2 uv : TEXCOORD0; };
            V vert(A i) { V o; o.p = TransformObjectToHClip(i.p.xyz); o.uv = i.uv; return o; }
            float karma(float2 p) { return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
            float3 katman(float2 u, float3 c, float n, float taban, float boy, float3 renk, float tohum)
            {
                float s = floor(u.x * n), f = frac(u.x * n); float h = taban + boy * karma(float2(s, tohum));
                if (u.y > h) return c;
                float3 b = renk * (.75 + .5 * karma(float2(s, tohum + 1)));
                float2 g = float2(f * 5, (h - u.y) * 34); float2 fg = frac(g);
                float pen = step(.28, fg.x) * step(fg.x, .72) * step(.3, fg.y) * step(fg.y, .8) * step(.3, g.x) * step(g.x, 4.7);
                float yan = step(.55, karma(floor(g) + s * 17 + tohum));
                float3 cam = lerp(lerp(_Bina.rgb, _Ust.rgb, .35) * .5, lerp(float3(.03,.04,.06), float3(1.6,1.0,.45), yan), _Gece);
                return lerp(b, cam, pen);
            }
            half4 frag(V i) : SV_Target
            {
                float2 u = i.uv; float3 c = lerp(_Alt.rgb, _Ust.rgb, saturate((u.y - .35) * 1.7));
                c = katman(u + .13, c, 9, .52, .2, lerp(_Bina.rgb, _Alt.rgb, .5), 3);
                c = katman(u, c, 6, .40, .24, _Bina.rgb, 11);
                return half4(c, 1);
            }
            ENDHLSL
        }
    }
}
