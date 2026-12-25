public static class Market {
 public static readonly string[] Types={"Kasa","Monitör","Klavye","Mouse","Kulaklık","Koltuk","Masa"};
 public static readonly int[,] Price={{800,1500,2500,4000,6000,9000,13000,18000,25000,35000,48000,65000,90000,125000,175000},
{300,500,750,1200,1800,2500,3500,5000,7500,10000,14000,19000,27000,38000,55000},
{100,200,350,500,750,1000,1400,1900,2500,3200,4200,5500,7000,9000,12000},
{75,150,250,400,600,850,1200,1600,2100,2800,3600,4500,6000,8000,10000},
{100,200,350,500,800,1100,1500,2000,2700,3500,4500,6000,8000,11000,15000},
{150,300,500,800,1200,1800,2500,3500,5000,7000,9500,13000,18000,25000,35000},
{250,400,650,900,1300,1800,2500,3200,4500,6000,8000,11000,15000,20000,30000}};
 static readonly string[,] Names={{"Retro Box","Office Mini","Basic Tower","Nova Lite","Falcon","Phantom","Vortex","Shadow RGB","Inferno","Spectre X","Venom Pro","Eclipse","Titan Ultra","Galaxy X","Apex Extreme"},{"Retro CRT","Basic LCD","Office View","Slim Vision","Nova Screen","Fast View","Gaming Lite","Falcon Display","Shadow View","Phantom Pro","Ultra Curve","Quantum","Titan View","Galaxy Wide","Apex Vision"}};
 public static string Model(int i,int n)=>i<2?Names[i,n]:Types[i]+" "+(n+1).ToString("00");
 public static readonly int[] Watts={100,120,150,180,210,250,300,350,400,450,500,550,650,750,850};
 static readonly int[] Weight={40,20,8,8,7,12,5}, Fees={50,75,110,160,220,300,400,550,750,1000};
 public static int Fee(int[] parts){
  int score=0;
  for(int i=0;i<7;i++)score+=Weight[i]*parts[i];
  return Fees[score*9/1400];
 }
}
