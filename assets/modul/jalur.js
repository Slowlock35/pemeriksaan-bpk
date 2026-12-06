/* Modul Jalur — View: papan pipeline permintaan dokumen BPK (kata pemilik 6 Desember 2026 19.26.51).
 * Model terbuka (data.json -> modul.jalur): jumlah butir per tahap dan jumlah butir yang ber-gap tinggi.
 * Model terkunci (locked.bin -> modul.jalur): per butir — label, lembar, kamar, penanggung jawab, anggota, fase 1 / fase 2 / pemeriksaan
 * kedua, berkas di folder kerja (folder siap dikirim, folder unggah, kamar), berkas yang sudah tersalin ke folder BPK, gap yang menyangkut
 * butir (tingkat risiko + ringkasan untuk tim) dan gap kamar lainnya; berkas tingkat bagian.
 * Papan mengikuti register dan folder kerja pada saat halaman diperbarui - bukan daftar tetap: butir atau folder unggah baru muncul
 * begitu dicatat. Kolom = tahap: diminta -> di folder kerja -> diperiksa -> di folder BPK. */
Halaman.daftar({
  id: "jalur",
  judul: "Jalur",
  ikon: "jalur",
  lencana: function () { return Halaman.blok("jalur").tinggi || 0; },
  render: function (H, p) {
    var buka = H.blok("jalur") || {};
    var rinci = H.kunci("jalur");
    var TAHAP = [
      { id: "diminta", nama: "Diminta", ket: "belum ada berkas untuk butir ini" },
      { id: "kerja", nama: "Di folder kerja", ket: "berkas butir sedang dikumpulkan" },
      { id: "periksa", nama: "Diperiksa", ket: "fase 1 lengkap; fase 2 dan pemeriksaan kedua berjalan atau menunggu pengiriman" },
      { id: "bpk", nama: "Di folder BPK", ket: "berkas sudah tersalin ke folder BPK" }
    ];
    var tahapKe = function (id) { return TAHAP.map(function (t) { return t.id; }).indexOf(id); };
    var FASE = { LOLOS: "lolos", BELUM: "belum", DITAHAN: "ditahan" };   // catatan fase butir -> bahasa tim
    var butir = (rinci && rinci.butir) || [];
    var dibaca = rinci ? rinci.dibaca : buka.dibaca;

    p.appendChild(H.judul("Jalur permintaan dokumen BPK: posisi tiap butir dan gap yang menyangkut", "jalur"));
    var kata = H.el("div", "kartu kartu--lebar");
    kata.appendChild(H.el("div", "bilah-hint", "Setiap butir permintaan BPK bergerak dari kiri ke kanan: diminta, dikumpulkan di folder kerja, " +
      "diperiksa (fase 1, fase 2, pemeriksaan kedua), lalu tersalin ke folder BPK. Tekan sebuah kartu untuk melihat penanggung jawab, " +
      "jumlah berkas, dan gap yang menyangkut butir itu menurut tingkat risikonya."));
    if (dibaca === false) {
      kata.appendChild(H.el("div", "bilah-hint", "Jumlah berkas di folder kerja belum terbaca dari Google Drive saat halaman diperbarui; " +
        "posisi mengikuti catatan register saja."));
    }
    p.appendChild(kata);

    /* saringan lembar dan 'punya gap tinggi' berlaku pada kedua keadaan (terkunci: hanya hitungan kolom) */
    H.keadaan.jalurBuka = H.keadaan.jalurBuka || {};
    H.keadaan.jalurKolom = H.keadaan.jalurKolom || {};
    var BATAS = 8;                                            // kartu per kolom sebelum "tampilkan lainnya"
    var saring = H.keadaan.jalurSaring || "SEMUA", tinggi = !!H.keadaan.jalurTinggi;
    var cocokAktif = saring !== "SEMUA" || tinggi;            // ada saringan: seluruh hasil saringan ditampilkan
    var lembar = [];
    butir.forEach(function (b) { if (lembar.indexOf(b.lembar) < 0) lembar.push(b.lembar); });
    if (saring !== "SEMUA" && lembar.indexOf(saring) < 0) saring = H.keadaan.jalurSaring = "SEMUA";
    var cocok = function (b) { return (saring === "SEMUA" || b.lembar === saring) && (!tinggi || b.gap.TINGGI > 0); };
    var jumlahLembar = function (l) { return butir.filter(function (b) { return l === "SEMUA" || b.lembar === l; }).length; };
    var chip = H.el("div", "saring");
    chip.setAttribute("role", "group");
    chip.setAttribute("aria-label", "Saring menurut lembar permintaan");
    function tombol(teks, nilai, aktif, klik) {
      var t = H.el("button", null, teks);
      t.type = "button";
      t.setAttribute("aria-pressed", aktif ? "true" : "false");
      t.onclick = klik;
      chip.appendChild(t);
    }
    tombol("Semua" + (butir.length ? " · " + jumlahLembar("SEMUA") : ""), "SEMUA", saring === "SEMUA" && !tinggi,
      function () { H.keadaan.jalurSaring = "SEMUA"; H.keadaan.jalurTinggi = false; H.renderUlang(); });
    lembar.forEach(function (l) {
      tombol(l + " · " + jumlahLembar(l), l, saring === l && !tinggi, function () { H.keadaan.jalurSaring = l; H.keadaan.jalurTinggi = false; H.renderUlang(); });
    });
    if (butir.some(function (b) { return b.gap.TINGGI > 0; })) {
      tombol("Punya gap tinggi · " + buka.tinggi, "TINGGI", tinggi, function () { H.keadaan.jalurSaring = "SEMUA"; H.keadaan.jalurTinggi = true; H.renderUlang(); });
    }
    p.appendChild(chip);

    var papan = H.el("div", "jalur");
    papan.setAttribute("role", "list");
    TAHAP.forEach(function (t, i) {
      var kolom = H.el("section", "jalur__kolom");
      kolom.setAttribute("role", "listitem");
      kolom.dataset.tahap = t.id;
      kolom.setAttribute("aria-label", "Tahap " + (i + 1) + ": " + t.nama);
      var kepala = H.el("div", "jalur__kepala");
      var no = H.el("span", "jalur__no", String(i + 1));
      kepala.appendChild(no);
      var judulKolom = H.el("div", "jalur__kolomnama");
      judulKolom.appendChild(H.el("div", null, t.nama));
      judulKolom.appendChild(H.el("div", "bilah-hint", t.ket));
      kepala.appendChild(judulKolom);
      var isi = butir.filter(function (b) { return b.posisi === t.id && cocok(b); });
      var jumlah = H.el("span", "status status--teal", String(rinci ? isi.length : ((buka.tahap || {})[t.id] || 0)));
      kepala.appendChild(jumlah);
      kolom.appendChild(kepala);
      isi.sort(function (a, b) { return (b.gap.TINGGI - a.gap.TINGGI) || (parseInt(a.no, 10) || 999) - (parseInt(b.no, 10) || 999); });
      var daftar = H.el("div", "jalur__daftar");
      /* kolom panjang tidak memanjangkan papan: paling banyak BATAS kartu dulu (yang ber-gap tinggi di atas), sisanya dibuka bila perlu */
      var semuaTampil = !!H.keadaan.jalurKolom[t.id];
      var ditampilkan = semuaTampil || cocokAktif ? isi : isi.slice(0, BATAS);
      ditampilkan.forEach(function (b) { daftar.appendChild(kartu(H, b, TAHAP, tahapKe, dibaca)); });
      if (isi.length > ditampilkan.length) {
        var lebih = H.el("button", "jalur__lainnya", "Tampilkan " + (isi.length - ditampilkan.length) + " butir lainnya di tahap ini");
        lebih.type = "button";
        lebih.onclick = function () { H.keadaan.jalurKolom[t.id] = true; H.renderUlang(); };
        daftar.appendChild(lebih);
      } else if (semuaTampil && isi.length > BATAS) {
        var ringkas = H.el("button", "jalur__lainnya", "Ringkaskan ke " + BATAS + " kartu");
        ringkas.type = "button";
        ringkas.onclick = function () { H.keadaan.jalurKolom[t.id] = false; H.renderUlang(); };
        daftar.appendChild(ringkas);
      }
      if (rinci && !daftar.children.length) {
        daftar.appendChild(H.kosong(saring === "SEMUA" && !tinggi ? "Belum ada butir di tahap ini."
          : "Tidak ada butir di tahap ini untuk saringan yang dipilih.", "centang"));
      }
      kolom.appendChild(daftar);
      papan.appendChild(kolom);
    });
    p.appendChild(papan);
    if (!rinci) {
      p.appendChild(H.el("div", "kartu kartu--lebar", "Kartu tiap butir, penanggung jawab, jumlah berkas, dan gap yang menyangkutnya terbuka " +
        "bila halaman dibuka lewat tautan pada pesan grup WAG."));
      return;
    }

    /* berkas tingkat bagian pada lembar tambahan (mis. Form Lembur 2026 dan indeks bukti lembur): milik bagian, bukan salah satu butir */
    (rinci.bagian || []).forEach(function (g) {
      var k = H.el("div", "kartu kartu--lebar jalur__bagian");
      var teks = H.el("div");
      teks.appendChild(H.el("strong", null, "Berkas tingkat bagian: " + g.nama));
      teks.appendChild(H.el("div", "aksi-unggah__ket",
        (g.bantu == null ? "jumlah di folder kerja belum terbaca dari Drive" : g.bantu + " berkas di folder kerja") + " · " +
        (g.terkirim ? g.terkirim + " berkas sudah tersalin ke folder BPK" + (g.terakhir ? " (terakhir " + H.tgl(g.terakhir.slice(0, 10)) + ")" : "")
                    : "belum ada yang tersalin ke folder BPK")));
      k.appendChild(teks);
      p.appendChild(k);
    });

    /* kamar yang dokumennya belum tercatat sebagai butir permintaan BPK: persiapan internal - masuk papan begitu butirnya dicatat */
    var dipakai = {};
    butir.forEach(function (b) { dipakai[b.kamar] = true; });
    var siap = H.kategori().filter(function (k) { return !dipakai[k.id]; });
    if (siap.length) {
      p.appendChild(H.judul("Kamar yang dokumennya belum tercatat sebagai butir permintaan BPK", "map"));
      var gulir = H.el("div", "tabel-gulir");
      var t = H.el("table", "tabel");
      t.appendChild(H.el("caption", "visually-hidden", "Kamar tanpa butir permintaan BPK: berkas di kamar dan gap terbuka"));
      var hr = H.el("tr");
      ["Kamar", "Nama kamar", "Berkas di kamar", "INDEKS", "Gap terbuka"].forEach(function (h) {
        var th = H.el("th", null, h);
        th.scope = "col";
        hr.appendChild(th);
      });
      var kepalaT = H.el("thead");
      kepalaT.appendChild(hr);
      t.appendChild(kepalaT);
      var badan = H.el("tbody");
      siap.forEach(function (k) {
        var tr = H.el("tr");
        tr.appendChild(H.sel(H.el("td", "kode", k.id), "utama", "Kamar"));
        tr.appendChild(H.sel(H.el("td", null, k.nama), "", "Nama kamar"));
        tr.appendChild(H.sel(H.el("td", null, H.teksDokumen(k.dokumen, dibaca)), "", "Berkas di kamar"));
        tr.appendChild(H.sel(H.el("td", null, k.dokumen && k.dokumen.baris_indeks ? H.ribuan(k.dokumen.baris_indeks) + " baris" : "belum terisi"), "", "INDEKS"));
        var gd = H.el("td");
        var bagian = H.rincianGap(k.gap);
        gd.appendChild(H.el("div", null, bagian.length ? H.jumlahGap(k.gap) + " gap: " + bagian.join(", ") : "tidak ada"));
        if (bagian.length) {
          var b = H.el("button", "tombol tombol--sekunder", "Lihat di tab Gap");
          b.type = "button";
          b.onclick = function () { H.keadaan.saring = k.id; H.renderUlang(); H.bukaTab("gap"); };
          gd.appendChild(b);
        }
        tr.appendChild(H.sel(gd, "", "Gap terbuka"));
        badan.appendChild(tr);
      });
      t.appendChild(badan);
      gulir.appendChild(t);
      p.appendChild(gulir);
    }

    /* ---------- satu kartu butir: kepala bisa ditekan (posisi + ringkasan), rincian di bawahnya ---------- */
    function kartu(H, b, TAHAP, tahapKe, dibaca) {
      var terbuka = !!H.keadaan.jalurBuka[b.no];
      var art = H.el("article", "jalur__kartu");
      art.dataset.tahap = b.posisi;
      if (b.gap.TINGGI) art.dataset.tinggi = "1";
      var kepala = H.el("button", "jalur__buka");
      kepala.type = "button";
      kepala.setAttribute("aria-expanded", terbuka ? "true" : "false");
      kepala.setAttribute("aria-controls", "jalur-rinci-" + b.no);
      var langkah = H.el("div", "jalur__langkah");
      langkah.setAttribute("aria-hidden", "true");
      var kini = tahapKe(b.posisi);
      TAHAP.forEach(function (x, i) {
        var s = H.el("span", "jalur__titik");
        s.dataset.sudah = i <= kini ? "1" : "0";
        langkah.appendChild(s);
      });
      kepala.appendChild(langkah);
      var baris = H.el("div", "jalur__baris");
      baris.appendChild(H.el("span", "jalur__kamar", b.kamar));
      baris.appendChild(H.el("span", "jalur__lembar", b.lembar));
      kepala.appendChild(baris);
      kepala.appendChild(H.el("div", "jalur__nama", b.label));
      kepala.appendChild(H.el("div", "jalur__fakta", fakta(b, dibaca)));
      var gap = H.el("div", "jalur__gap");
      var total = 0;
      H.tingkat.forEach(function (t) {
        if (!b.gap[t]) return;
        total += b.gap[t];
        var g = H.IKON.tingkat[t] || H.IKON.tingkat.PERLU_VERIFIKASI;
        gap.appendChild(H.stikel(H.label("tingkat", t) + " " + b.gap[t], g[1], g[0]));
      });
      if (!total) gap.appendChild(H.stikel("Tanpa gap yang menyangkut", "selesai", "centang"));
      kepala.appendChild(gap);
      art.appendChild(kepala);
      if (terbuka) art.appendChild(rincian(H, b, dibaca));
      kepala.onclick = function () { H.keadaan.jalurBuka[b.no] = !terbuka; H.renderUlang(); };
      return art;
    }

    /* satu baris fakta pada kepala kartu: yang paling menentukan posisi */
    function fakta(b, dibaca) {
      var belum = dibaca === false ? " (jumlah folder kerja belum terbaca dari Drive)" : "";
      if (b.posisi === "bpk") {
        return H.ribuan(b.terkirim) + " berkas di folder BPK" + (b.terakhir ? " · terakhir " + H.tgl(b.terakhir.slice(0, 10)) : "");
      }
      if (b.posisi === "periksa") {
        var f = [b.fase1 === "LOLOS" ? "fase 1 lengkap" : "fase 1 " + FASE[b.fase1],
                 b.fase2 === "LOLOS" ? "fase 2 lengkap" : "fase 2 " + FASE[b.fase2],
                 b.cek === "LOLOS" ? "pemeriksaan kedua lolos" : "pemeriksaan kedua " + FASE[b.cek]];
        return f.join(" · ") + (b.bantu == null ? "" : " · " + H.ribuan(b.bantu) + " berkas siap dikirim") + belum;
      }
      if (b.posisi === "kerja") {
        var bagian = [];
        if (b.bantu) bagian.push(H.ribuan(b.bantu) + " berkas siap dikirim");
        var n = 0;
        b.unggah.forEach(function (u) { n += u.berkas || 0; });
        if (b.unggah.length) bagian.push(H.ribuan(n) + " berkas di folder unggah");
        if (!bagian.length) bagian.push(H.ribuan(b.kamar_berkas) + " berkas di kamar " + b.kamar);
        return bagian.join(" · ") + belum;
      }
      return "belum ada berkas" + (b.unggah.length ? " di " + b.unggah.length + " folder unggah" : "") + " · kamar " + b.kamar + ": " +
        H.ribuan(b.kamar_berkas) + " berkas" + belum;
    }

    function rincian(H, b, dibaca) {
      var d = H.el("div", "jalur__rinci");
      d.id = "jalur-rinci-" + b.no;
      if (b.nama) d.appendChild(H.el("p", "jalur__uraian", b.nama));
      var dl = H.el("dl", "jalur__def");
      function baris(istilah, nilai) {
        dl.appendChild(H.el("dt", null, istilah));
        dl.appendChild(H.el("dd", null, nilai));
      }
      baris("Penanggung jawab", b.pj || "belum diputuskan");
      if (b.anggota) baris("Anggota", b.anggota);
      d.appendChild(dl);

      /* tahap pemeriksaan: warna bukan satu-satunya penanda (teks status ikut ditulis) */
      var periksa = H.el("div", "jalur__gap");
      if (b.fase1) {
        periksa.appendChild(H.stikel("Fase 1: " + FASE[b.fase1], b.fase1 === "LOLOS" ? "selesai" : b.fase1 === "DITAHAN" ? "terlambat" : "rencana"));
        periksa.appendChild(H.stikel("Fase 2: " + FASE[b.fase2], b.fase2 === "LOLOS" ? "selesai" : b.fase2 === "DITAHAN" ? "terlambat" : "rencana"));
        periksa.appendChild(H.stikel("Pemeriksaan kedua: " + FASE[b.cek], b.cek === "LOLOS" ? "selesai" : "rencana"));
      } else {
        periksa.appendChild(H.stikel("Jalur sendiri: form perjalanan dinas", "teal"));
      }
      d.appendChild(periksa);

      /* folder kerja: folder siap dikirim (folder bantu butir), folder unggah, kamar */
      var kerja = H.el("ul", "jalur__def jalur__def--isi");
      if (b.bantu != null) {
        kerja.appendChild(H.el("li", null, dibaca === false ? "Folder siap dikirim: belum terbaca dari Drive"
          : "Folder siap dikirim: " + H.ribuan(b.bantu) + " berkas"));
      }
      b.unggah.forEach(function (u) {
        var li = H.el("li");
        var a = H.el("a", null, u.nama ? u.nama.replace(/^[^/]+\//, "") : "folder unggah");
        a.href = u.folder_url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        li.appendChild(a);
        li.appendChild(document.createTextNode(" — " + (u.berkas == null ? "belum terbaca dari Drive" : H.ribuan(u.berkas) + " berkas")));
        kerja.appendChild(li);
      });
      var kamarUrl = b.kamar_folder && b.kamar_folder.folder_url;
      if (kamarUrl || b.kamar_berkas || b.kamar_indeks) {
        var lk = H.el("li");
        lk.appendChild(document.createTextNode("Kamar " + b.kamar + ": " + (dibaca === false ? "belum terbaca dari Drive" :
          H.teksDokumen({ terunggah: b.kamar_berkas, baris_indeks: b.kamar_indeks }, true))));
        if (kamarUrl) {
          var ka = H.el("a", "jalur__tautan", "Buka folder kamar");
          ka.href = kamarUrl;
          ka.target = "_blank";
          ka.rel = "noopener noreferrer";
          lk.appendChild(document.createTextNode(" · "));
          lk.appendChild(ka);
        }
        kerja.appendChild(lk);
      }
      d.appendChild(kerja);

      /* folder BPK: hanya catatan register (tidak ada tautan folder BPK - tim tidak menulis ke sana) */
      d.appendChild(H.el("div", "jalur__bpk" + (b.terkirim ? " jalur__bpk--sudah" : ""), b.terkirim
        ? "Sudah tersalin ke folder BPK: " + H.ribuan(b.terkirim) + " berkas" + (b.terakhir ? " · terakhir " + H.tgl(b.terakhir.slice(0, 10)) : "")
        : "Belum ada berkas yang tersalin ke folder BPK"));

      /* gap yang menyangkut butir ini, tertinggi lebih dulu */
      d.appendChild(H.el("div", "jalur__ket", "Gap yang menyangkut butir ini (" + H.jumlahGap(b.gap) + ")"));
      var daftarGap = H.el("ul", "daftar-gap");
      var milik = b.gap_rinci.slice().sort(function (x, y) { return H.tingkat.indexOf(x.tingkat) - H.tingkat.indexOf(y.tingkat); });
      milik.forEach(function (g) { daftarGap.appendChild(kartuGap(H, g)); });
      if (!milik.length) daftarGap.appendChild(H.kosong("Tidak ada gap terbuka yang menyangkut butir ini.", "centang"));
      d.appendChild(daftarGap);

      /* gap kamar lainnya: konteks kamar, bukan risiko butir - dibuka bila perlu */
      if (b.kamar_gap.length) {
        var kunci = b.no + "-kamar", terbuka = !!H.keadaan.jalurBuka[kunci];
        var t = H.el("button", "jalur__lainnya", "Gap lain di kamar " + b.kamar + " (" + b.kamar_gap.length + ")");
        t.type = "button";
        t.setAttribute("aria-expanded", terbuka ? "true" : "false");
        t.appendChild(H.ikon("panah"));
        t.onclick = function () { H.keadaan.jalurBuka[kunci] = !terbuka; H.renderUlang(); };
        d.appendChild(t);
        if (terbuka) {
          var dk = H.el("ul", "daftar-gap jalur__gap-kamar");
          b.kamar_gap.slice().sort(function (x, y) { return H.tingkat.indexOf(x.tingkat) - H.tingkat.indexOf(y.tingkat); })
            .forEach(function (g) { dk.appendChild(kartuGap(H, g)); });
          d.appendChild(dk);
        }
      }
      return d;
    }

    /* satu kartu gap: bentuk yang sama dengan tab Gap (ikon dan garis kiri mengikuti tingkat risiko) */
    function kartuGap(H, g) {
      var li = H.el("li", "gap"), i = H.el("div", "gap__ikon");
      li.dataset.tingkat = g.tingkat;
      i.appendChild(H.ikon((H.IKON.tingkat[g.tingkat] || H.IKON.tingkat.PERLU_VERIFIKASI)[0]));
      li.appendChild(i);
      var isi = H.el("div", "gap__isi"), atas = H.el("div", "gap__atas");
      atas.appendChild(H.stikelTingkat(g.tingkat));
      atas.appendChild(H.stikel(g.fase === 1 ? "Dokumen" : "Isi", g.fase === 1 ? "rencana" : "teal"));
      atas.appendChild(H.stikel(H.label("gap", g.status), g.status === "SELESAI" ? "selesai" : "teal", g.status === "DIPERIKSA" ? "cari" : null));
      isi.appendChild(atas);
      var bagian = g.untuk_tim ? H.pecahRingkasan(g.untuk_tim) : null;
      isi.appendChild(H.el("div", "gap__judul", bagian ? bagian.keadaan : "Rincian temuan ini belum diringkas untuk tim."));
      if (bagian && bagian.tindakan) isi.appendChild(H.el("div", "gap__tindakan", bagian.tindakan));
      if (g.diperbarui) isi.appendChild(H.el("div", "bilah-hint", "Diperbarui " + H.tgl(g.diperbarui)));
      li.appendChild(isi);
      return li;
    }
  }
});
