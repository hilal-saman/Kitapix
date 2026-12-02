using System.Text;
using System.Text.Json;

namespace urun_oneri_arayuz
{
    public partial class Form1 : Form
    {
        private static readonly HttpClient client = new HttpClient();

        public Form1()
        {
            InitializeComponent();
        }

        private async void button1_Click(object? sender, EventArgs e)
        {
            var urunler = textBox1.Text.Split(",");
            List<string> list = new List<string>();

            foreach (var urun in urunler)
            {
                string temiz_urun = urun.Trim();
                if (!string.IsNullOrWhiteSpace(temiz_urun))
                {
                    list.Add(temiz_urun);
                }
            }

            listBox1.Items.Clear();

            if (list.Count == 0)
            {
                listBox1.Items.Add("Lütfen en az bir ürün adı giriniz.");
                textBox1.Focus();
                return;
            }

            SepetIstegi sepet_istegi = new SepetIstegi();
            sepet_istegi.urunler = list;
            sepet_istegi.mode = radioButton2.Checked ? "kategori" : "urun_adi";

            button1.Enabled = false;
            listBox1.Items.Add("Öneriler yükleniyor...");

            try
            {
                string json_urunler = JsonSerializer.Serialize(sepet_istegi);
                using var urunler_paket = new StringContent(json_urunler, Encoding.UTF8, "application/json");
                using var response = await client.PostAsync("http://localhost:5005/api/urun_oneri", urunler_paket);

                listBox1.Items.Clear();

                if (!response.IsSuccessStatusCode)
                {
                    listBox1.Items.Add($"Öneriler alınamadı. Sunucu hata kodu: {(int)response.StatusCode}.");
                    return;
                }

                var json_sonuc = await response.Content.ReadAsStringAsync();
                var sonuc = JsonSerializer.Deserialize<List<OneriSonucu>>(json_sonuc) ?? new List<OneriSonucu>();

                if (sonuc.Count == 0)
                {
                    listBox1.Items.Add("Şu an size uygun bir önerimiz bulunmamaktadır.");
                }
                else
                {
                    foreach (var item in sonuc)
                    {
                        if (!string.IsNullOrEmpty(item.kategori))
                        {
                            listBox1.Items.Add($"[{item.kategori}] {item.urun} (Skor: {item.skor}) (Frekans: {item.frekans})");
                        }
                        else
                        {
                            listBox1.Items.Add($"{item.urun} (Skor: {item.skor})");
                        }
                    }
                }
            }
            catch (HttpRequestException)
            {
                listBox1.Items.Clear();
                listBox1.Items.Add("Sunucuya bağlanılamadı. API servislerinin çalıştığından emin olunuz.");
            }
            catch (TaskCanceledException)
            {
                listBox1.Items.Clear();
                listBox1.Items.Add("İstek zaman aşımına uğradı. Lütfen tekrar deneyiniz.");
            }
            catch (JsonException)
            {
                listBox1.Items.Clear();
                listBox1.Items.Add("Sunucudan gelen öneri bilgileri okunamadı.");
            }
            finally
            {
                button1.Enabled = true;
            }
        }
    }

    public class OneriSonucu
    {
        public string? urun { get; set; }
        public double skor { get; set; }
        public string? kategori { get; set; }
        public int frekans { get; set; }
    }

    public class SepetIstegi
    {
        public List<string>? urunler { get; set; }
        public string? mode { get; set; }
    }
}
