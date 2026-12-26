// Bütün ekran görüntüleri tek shader'da çizilir. _Kip: 0 kapalı, 1 masaüstü, 2 oyun, 3 arıza, 4 eğitim
Shader "Kafe/Ekran"
{
    Properties { _Kip("Kip", Float) = 0 _Tohum("Tohum", Float) = 0 _Ilerleme("Ilerleme", Float) = 0.5 _Parlaklik("Parlaklik", Float) = 1.3 _Oyun("Oyun", Float) = 0 }
    SubShader
    {
        Tags { "RenderType"="Opaque" "RenderPipeline"="UniversalPipeline" "Queue"="Geometry" }
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        CBUFFER_START(UnityPerMaterial)
        float _Kip, _Tohum, _Ilerleme, _Parlaklik, _Oyun;
        CBUFFER_END
        struct A { float4 p : POSITION; float2 uv : TEXCOORD0; float3 n : NORMAL; UNITY_VERTEX_INPUT_INSTANCE_ID };
        struct V { float4 p : SV_POSITION; float2 uv : TEXCOORD0; float3 n : TEXCOORD1; };
        V vert(A i) { V o; UNITY_SETUP_INSTANCE_ID(i); o.p = TransformObjectToHClip(i.p.xyz); o.uv = i.uv; o.n = TransformObjectToWorldNormal(i.n); return o; }
        float kare(float2 p, float2 m, float2 y) { float2 d = abs(p - m) - y; return step(max(d.x, d.y), 0); }
        float karma(float2 p) { return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
        ENDHLSL
        Pass
        {
            Name "Forward" Tags { "LightMode"="UniversalForward" }
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            float3 masaustu(float2 u, float t)
            {
                float3 c = lerp(float3(.03,.10,.16), float3(.08,.35,.40), u.y + .15 * sin(u.x * 5 + t * .2));
                c += float3(.9,.5,.15) * smoothstep(.012, 0, abs(length((u - float2(.5,.55)) * float2(1.6,1)) - .16)) * .8;
                c += float3(.9,.5,.15) * kare(u, float2(.5,.55), float2(.035,.055));
                [unroll] for (int k = 0; k < 4; k++) c = lerp(c, float3(.75,.85,.9), kare(u, float2(.06, .88 - k * .15), float2(.025,.04)));
                c = lerp(c, float3(.02,.04,.06), step(u.y, .07));
                c += float3(.5,.8,.9) * kare(u, float2(.03,.035), float2(.015,.02)) ;
                return c;
            }
            // Yandan akan basit koşu oyunu: dağlar, zemin, engeller, zıplayan karakter, puan çubuğu.
            float3 oyun(float2 u, float t)
            {
                t = t * (.8 + .3 * frac(_Tohum * .37)) + _Tohum * 13.7;
                float ton = frac(_Tohum * .61);
                float3 gok = lerp(float3(.95,.55,.35), float3(.25,.55,.95), ton);
                float3 c = lerp(gok, gok * .45, u.y);
                float d1 = .42 + .10 * sin(u.x * 5 + t * .25) + .05 * sin(u.x * 13 + t * .65);
                c = lerp(c, gok * .38, step(u.y, d1));
                float d2 = .30 + .06 * sin(u.x * 8 + t * .8 + 2) + .03 * sin(u.x * 21 + t * 2.1);
                c = lerp(c, float3(.10,.30,.22), step(u.y, d2));
                c = lerp(c, lerp(float3(.35,.22,.12), float3(.30,.65,.25), step(.15, u.y)), step(u.y, .18));
                float x = u.x * 3 + t * 1.4; float s = floor(x); float fx = frac(x) - .5;
                float h = .05 + .09 * karma(float2(s, _Tohum));
                float engel = step(.35, karma(float2(s, 7))) * step(abs(fx), .11) * step(.18, u.y) * step(u.y, .18 + h);
                c = lerp(c, float3(.85,.2,.2), engel);
                float2 al = float2(fx * .5, u.y - .45 - .05 * sin(t * 3 + s)); 
                c = lerp(c, float3(1,.85,.2), step(length(al), .028) * step(karma(float2(s, 3)), .6));
                float zip = abs(sin(t * 2.2)); float y = .23 + .20 * zip * zip;
                c = lerp(c, float3(.95,.95,1), kare(u, float2(.25, y), float2(.022,.05)));
                c = lerp(c, float3(.2,.4,.95), kare(u, float2(.25, y - .015), float2(.024,.025)));
                c = lerp(c, float3(.03,.03,.04), kare(u, float2(.19,.93), float2(.16,.03)));
                c = lerp(c, float3(.3,.95,.4), kare(u, float2(.19 - .15 * (1 - frac(.9 - t * .02)), .93), float2(.15 * frac(.9 - t * .02), .02)));
                return c;
            }
            // Arkadan görünen araba yarışı: kıvrılan yol, kenar taşları, iki rakip, hız çubuğu.
            float araba(float2 p, float b) { p /= b; return max(kare(p, float2(0,.28), float2(.5,.28)), kare(p, float2(0,.66), float2(.34,.16))); }
            float3 yaris(float2 u, float t)
            {
                const float uf = .58; float3 c = lerp(float3(.98,.62,.38), float3(.25,.35,.75), saturate((u.y - uf) * 2.6));
                c = lerp(c, float3(.95,.9,.6), step(length((u - float2(.68,.74)) * float2(1.6,1)), .07));
                c = lerp(c, float3(.28,.25,.42), step(u.y, uf + .05 + .035 * sin(u.x * 9 + sin(t * .3) * 2) + .02 * sin(u.x * 23)));
                float kiv = sin(t * .45) * .30 + sin(t * .21) * .16;
                if (u.y < uf)
                {
                    float y = uf - u.y, z = .16 / (y + .012), yol = z * 3 + t * 9; float g = .02 + y * .95;
                    float x = (u.x - .5 - kiv * (uf - .12 - y) * (uf - .12 - y) * step(y, uf - .12)) / g; float ax = abs(x), s = step(.5, frac(yol * .25));
                    c = lerp(float3(.16,.45,.18), float3(.20,.54,.21), s);
                    c = lerp(c, lerp(float3(.9,.9,.9), float3(.85,.15,.12), step(.5, frac(yol * .5))), step(ax, .62));
                    c = lerp(c, float3(.25,.25,.28), step(ax, .55)); c = lerp(c, float3(.95,.95,.9), step(ax, .018) * s);
                }
                [unroll] for (int k = 0; k < 2; k++)
                {
                    float f = frac(t * (.13 + .05 * k) + k * .47), y = .02 + f * f * .5, g = .02 + y * .95; float2 m = float2(.5 + kiv * pow(max(uf - .12 - y, 0), 2) + (k * 2 - 1) * .27 * g, uf - y);
                    c = lerp(c, k ? float3(.95,.8,.15) : float3(.2,.75,.85), araba(u - m, g * .30));
                }
                float2 b = u - float2(.5 + .09 * sin(t * .9), .05); c = lerp(c, float3(.85,.1,.12), araba(b, .20)); c = lerp(c, float3(.08,.1,.14), kare(b, float2(0,.135), float2(.05,.022)));
                c = lerp(c, float3(1,.75,.3), kare(abs(b.x) * float2(1,0) + float2(0, b.y), float2(.075,.07), float2(.014,.012)));
                c = lerp(c, float3(.03,.03,.04), kare(u, float2(.84,.08), float2(.13,.035))); float hz = .75 + .2 * sin(t * .7);
                return lerp(c, float3(1,.6,.1), kare(u, float2(.72 + .12 * hz, .08), float2(.12 * hz,.02)));
            }
            // Kuş bakışı arena: kayan zemin, siperler, ortada oyuncu, dolanan rakipler, atışlar, küçük harita.
            float3 arena(float2 u, float t)
            {
                float2 p = (u - .5) * float2(1.6,1), kay = float2(sin(t * .23) * 3, t * .22), w = p * 4 + kay, h = floor(w), f = frac(w) - .5;
                float3 c = float3(.20,.22,.30) + .03 * fmod(abs(h.x + h.y), 2); c += .05 * step(.47, max(abs(f.x), abs(f.y)));
                float sip = step(.80, karma(h)) * step(.45, length(p * 4)); c = lerp(c, float3(.44,.38,.33) + .14 * step(-.1, f.y), sip * step(max(abs(f.x), abs(f.y)), .40));
                [unroll] for (int k = 0; k < 4; k++)
                {
                    float a = k * 1.7 + t * (.25 + .07 * k); float2 m = float2(cos(a) * .55, sin(a * 1.3) * .34); float2 d = p - m; float l = length(d);
                    float3 r = k == 0 ? float3(.25,.65,1) : float3(1,.28,.25); c = lerp(c, float3(.05,.05,.07), step(l, .050)); c = lerp(c, r, step(l, .042));
                    c = lerp(c, r, kare(d, float2(0,.07), float2(.035 * frac(.9 - t * .05 * (k + 1)),.006)));
                    float v = frac(t * 1.6 + k * .31); float2 at = lerp(k == 0 ? m : 0, k == 0 ? float2(0,0) : m, v); c += float3(1,.85,.35) * smoothstep(.022, .006, length(p - at)) * step(.35, frac(t * .37 + k * .29));
                }
                float hal = abs(length(p) - .085); c = lerp(c, float3(.05,.05,.07), step(length(p), .056)); c = lerp(c, float3(.3,.95,.5), step(length(p), .047)); c += float3(.2,.7,.4) * smoothstep(.006, .001, hal);
                float2 q = u - float2(.90,.84); c = lerp(c, float3(.04,.06,.08), kare(q, 0, float2(.08,.13))); c = lerp(c, float3(.3,.95,.5), kare(q, 0, float2(.008,.013)));
                [unroll] for (int j = 1; j < 4; j++) { float a = j * 1.7 + t * (.25 + .07 * j); c = lerp(c, float3(1,.3,.25), kare(q, float2(cos(a) * .06, sin(a * 1.3) * .10), float2(.007,.011))); }
                c = lerp(c, float3(.03,.03,.04), kare(u, float2(.5,.06), float2(.20,.028))); return lerp(c, float3(.3,.95,.4), kare(u, float2(.5 - .06 + .06 * sin(t * .3), .06), float2(.13 + .06 * sin(t * .3),.016)));
            }
            // Okey: yeşil çuha, önde iki katlı ıstaka, karşıda rakip ıstakaları, ortada deste; sırası gelen taş çekilip atılır.
            // Yedi parçalı rakam; g -1..1 kutusunda
            float rakam(float2 g, float n)
            {
                static const int par[10] = { 63, 6, 91, 79, 102, 109, 125, 7, 127, 111 }; int m = par[(int)clamp(n, 0, 9)]; const float2 y = float2(1,.16), d = float2(.24,.58);
                return saturate(((m & 1) ? kare(g, float2(0,.84), y) : 0) + ((m & 2) ? kare(g, float2(.76,.42), d) : 0) + ((m & 4) ? kare(g, float2(.76,-.42), d) : 0) + ((m & 8) ? kare(g, float2(0,-.84), y) : 0)
                    + ((m & 16) ? kare(g, float2(-.76,-.42), d) : 0) + ((m & 32) ? kare(g, float2(-.76,.42), d) : 0) + ((m & 64) ? kare(g, 0, y) : 0));
            }
            float3 tas(float3 c, float2 p, float2 b, float n)
            {
                float2 d = abs(p) / b; if (max(d.x, d.y) > 1) return c; float r = floor(karma(float2(n, 5)) * 4);
                float3 k = r < 1 ? float3(.85,.12,.1) : r < 2 ? float3(.1,.25,.8) : r < 3 ? float3(.1,.1,.12) : float3(.9,.55,.05);
                float3 t = float3(.96,.92,.80) * (max(d.x, d.y) > .86 ? .72 : 1); float2 g = p / b; float yaz = rakam((g - float2(0,.30)) / float2(.36,.44), 1 + floor(karma(float2(n, 9)) * 9));
                t = lerp(t, k, saturate(yaz)); return lerp(t, k, step(length((g - float2(0,-.55)) * float2(1, b.y / b.x)), .26));
            }
            float3 okey(float2 u, float t)
            {
                float2 e = abs(u - .5); float3 c = float3(.07,.40,.24) * (1.1 - .7 * dot(u - .5, u - .5)); c = lerp(c, float3(.36,.20,.10), step(.47, max(e.x, e.y)));
                c = lerp(c, float3(.50,.29,.14), kare(u, float2(.5,.185), float2(.40,.155))); c = lerp(c, float3(.34,.19,.09), kare(u, float2(.5,.185), float2(.40,.006)));
                float el = floor(t / 5), sira = t - el * 5, sut = floor(karma(float2(el, 1)) * 13);
                float x = (u.x - .11) / .06, n = floor(x); if (n >= 0 && n < 13) [unroll] for (int k = 0; k < 2; k++)
                {
                    float bos = k == 1 && n == sut && sira < 3.4 && sira > .6 ? 1 : 0; float no = n + k * 17 + _Tohum * 31 + (k == 1 && n == sut ? el - step(sira, 3.4) : 0) * 7;
                    if (bos < .5 && (k == 1 || n < 10)) c = tas(c, float2((frac(x) - .5) * .06, u.y - .115 - k * .145), float2(.026,.060), no);
                }
                c = lerp(c, float3(.50,.29,.14), kare(u, float2(.5,.90), float2(.24,.035)) + kare(u, float2(.07,.62), float2(.025,.18)) + kare(u, float2(.93,.62), float2(.025,.18)));
                c = tas(c, u - float2(.58,.62), float2(.030,.066), 77 + _Tohum); [unroll] for (int j = 0; j < 3; j++) c = lerp(c, float3(.96,.92,.80) * (.7 + .1 * j), kare(u, float2(.45,.60 + j * .012), float2(.030,.066)));
                float2 yuva = float2(.14 + sut * .06, .26), at = float2(.80,.44); c = tas(c, u - at, float2(.026,.060), el + 40);
                if (sira > .6 && sira < 1.6) c = tas(c, u - lerp(yuva, at, smoothstep(.6, 1.5, sira)), float2(.026,.060), el * 7 + 3);
                if (sira > 2.3 && sira < 3.4) c = tas(c, u - lerp(float2(.45,.62), yuva, smoothstep(2.3, 3.3, sira)), float2(.026,.060), sut + 17 + _Tohum * 31 + el * 7);
                return c;
            }
            float3 ariza(float2 u, float t)
            {
                float3 c = float3(.02,.16,.62), b = float3(.85,.9,1);
                c = lerp(c, b, kare(u, float2(.14,.80), float2(.012,.02)) + kare(u, float2(.14,.70), float2(.012,.02)));
                float a = length((u - float2(.12,.75)) * float2(1.6,1)); 
                c = lerp(c, b, step(abs(length((u - float2(.21,.75)) * float2(1.6,1)) - .09), .008) * step(u.x, .20));
                float sat = floor((.56 - u.y) / .075); float ic = frac((.56 - u.y) / .075);
                float uz = .45 + .35 * karma(float2(sat, 2)); float kel = step(.18, frac(u.x * 11 + karma(float2(sat, floor(u.x * 11)))));
                if (sat >= 0 && sat < 5) c = lerp(c, b * .85, step(.3, ic) * step(ic, .7) * step(.1, u.x) * step(u.x, .1 + uz) * kel);
                c = lerp(c, b, kare(u, float2(.1 + .2, .1), float2(.2,.012)) * .35);
                c = lerp(c, b, kare(u, float2(.1 + .2 * frac(t * .07), .1), float2(.2 * frac(t * .07),.012)));
                return c;
            }
            float egri(float x, float g) { return lerp(.16, .84, 1 - exp(-3.2 * x)) + g * (.02 * sin(x * 60) + .015 * sin(x * 137 + 2)) - g * .16 * smoothstep(.55, 1, x); }
            float3 egitim(float2 u, float t)
            {
                float3 c = float3(.02,.035,.05);
                float2 g = abs(frac(u * float2(10,6)) - .5); c += float3(.03,.07,.08) * step(.47, max(g.x, g.y));
                float son = saturate(_Ilerleme * .9 + .05 + .012 * sin(t * 2));
                float e1 = egri(u.x, 0), e2 = egri(u.x, 1);
                float acik = step(u.x, son);
                c += acik * float3(.1,.9,.75) * smoothstep(.014, .002, abs(u.y - e1));
                c += acik * float3(1,.55,.15) * smoothstep(.014, .002, abs(u.y - e2));
                c += acik * float3(.02,.12,.1) * step(u.y, e2);
                c += float3(.8,1,1) * smoothstep(.02, .004, length((u - float2(son, egri(son, 1))) * float2(1.6,1))) * (.6 + .4 * sin(t * 6));
                float kol = floor(u.x * 40); float yag = step(u.y, .09 * karma(float2(kol, floor(t * 5 + karma(float2(kol, 1)) * 5))));
                c += float3(.1,.5,.6) * yag * step(.2, frac(u.x * 40));
                return c;
            }
            half4 frag(V i) : SV_Target
            {
                float2 u = i.uv; float t = _Time.y; float3 c;
                int k = (int)(_Kip + .5);
                if (k == 0) return half4(.008, .009, .011, 1);
                if (k == 1) c = masaustu(u, t); else if (k == 2) { int o = (int)(_Oyun + .5); c = o == 1 ? yaris(u, t) : o == 2 ? arena(u, t) : o == 3 ? okey(u, t) : oyun(u, t); } else if (k == 3) c = ariza(u, t); else c = egitim(u, t);
                float2 v = u * (1 - u); c *= .75 + .25 * saturate(pow(v.x * v.y * 16, .3));
                return half4(c * c * _Parlaklik, 1);
            }
            ENDHLSL
        }
        Pass
        {
            Name "DepthNormals" Tags { "LightMode"="DepthNormals" }
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            half4 frag(V i) : SV_Target { return half4(normalize(i.n), 0); }
            ENDHLSL
        }
        Pass
        {
            Name "DepthOnly" Tags { "LightMode"="DepthOnly" } ColorMask R
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            half frag(V i) : SV_Target { return i.p.z; }
            ENDHLSL
        }
    }
}
