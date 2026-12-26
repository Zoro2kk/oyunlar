using UnityEngine;

namespace Kafe.Ortak
{
    /// Resources/Modeller içindeki modeli verir; model henüz yoksa aynı ölçüde renkli kutu koyar.
    public static class Modeller
    {
        /// ad: "kasa_1", "masa" gibi. olcu: metre cinsinden yedek kutunun ölçüsü (taban y=0'da).
        public static GameObject Olustur(string ad, Vector3 olcu, Color renk, Transform ata = null)
        {
            var kok = new GameObject(ad);
            if (ata != null) kok.transform.SetParent(ata, false);
            var model = Resources.Load<GameObject>("Modeller/" + ad);
            if (model != null)
            {
                var m = Object.Instantiate(model, kok.transform); m.name = "Model";
            }
            else
            {
                var k = GameObject.CreatePrimitive(PrimitiveType.Cube); k.name = "Model";
                Object.Destroy(k.GetComponent<Collider>());
                k.transform.SetParent(kok.transform, false);
                k.transform.localScale = olcu; k.transform.localPosition = new Vector3(0, olcu.y / 2, 0);
                k.GetComponent<Renderer>().material.color = renk;
            }
            return kok;
        }
        public static bool Var(string ad) => Resources.Load<GameObject>("Modeller/" + ad) != null;
    }
}
