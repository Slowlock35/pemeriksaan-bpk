/* Kesiapan pemeriksaan langsung — bagian di awal tab Ringkasan (bukan tab baru). Kata pemilik 11 Desember 2026 pukul 06.56:26
 * butir (4): "update halaman HTML page"; brief KOORD 1 LAJUR-MONITORING-PAGE-20261211-01.
 * Model terbuka (data.json -> modul.kesiapan): rentang kunjungan pemeriksa dari entri resmi BPK pada kalender register dengan label
 * kejujuran, checklist 16 indikator, tujuh dimensi dengan hitungan fakta, dua belas peran (terpetakan atau belum), jumlah hal yang belum siap.
 * Model terkunci (locked.bin -> modul.kesiapan): nama orang per peran, butir yang belum lolos tiga gerbang, ringkasan gap tinggi.
 * Tanpa persen; tidak ada cara mengubah status dari halaman; warna bukan satu-satunya penanda. */
var HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
var KATA_TINGKAT = { TINGGI: "tinggi", SEDANG: "sedang", RENDAH: "rendah", PERLU_VERIFIKASI: "perlu verifikasi" };
var GERBANG = [["fase1", "Fase 1"], ["fase2", "Fase 2"], ["cek_koord", "Cek KOORD"]];

function ribuan(n) { return Halaman.ribuan(n); }
function dari(n, total, kata) { return ribuan(n) + " dari " + ribuan(total) + " " + kata; }

function tanggalDenganHari(iso) {
  return HARI[new Date(iso + "T12:00:00").getDay()] + ", " + Halaman.tgl(iso);
}

/* "<Hari>, <tanggal> sampai <Hari>, <tanggal>" - tanggal dibaca dari entri resmi BPK pada kalender register (Model m_kesiapan.rentang),
   bukan teks tetap. Tanpa entri resmi = belum ada jadwal resmi: rencana internal tidak ditayangkan (bukan berarti belum dikerjakan). */
function rentangTeks(u) {
  if (!u.ada) return "Belum ada jadwal resmi: pemeriksaan langsung dari BPK belum tercatat pada kalender register.";
  return tanggalDenganHari(u.mulai) + (u.sampai ? " sampai " + tanggalDenganHari(u.sampai) : "");
}

/* satu angka fakta: nama, nilai, dan catatan kecil */
function fakta(parent, nama, nilai, cat) {
  var k = Halaman.el("div", "kesiapan__fakta-item");
  k.appendChild(Halaman.el("dt", null, nama));
  k.appendChild(Halaman.el("dd", "kesiapan__nilai", nilai));
  if (cat) k.appendChild(Halaman.el("dd", "kesiapan__cat", cat));
  parent.appendChild(k);
}

/* lipatan asli peramban (details/summary); keadaan terbuka diingat selama halaman tidak dimuat ulang */
function lipat(nama, judul, penanda, terbukaAwal) {
  var H = Halaman, st = H.keadaan.lipat = H.keadaan.lipat || {};
  var det = H.el("details", "kesiapan__lipat");
  var s = H.el("summary", "kesiapan__ringkas");
  s.appendChild(H.el("span", "kesiapan__ringkas-judul", judul));
  if (penanda) s.appendChild(H.el("span", "kesiapan__ringkas-penanda", penanda));
  det.appendChild(s);
  var badan = H.el("div", "kesiapan__badan");
  det.appendChild(badan);
  det.addEventListener("toggle", function () { st[nama] = det.open; });
  det.open = st.hasOwnProperty(nama) ? st[nama] : !!terbukaAwal;
  return badan;
}

function stikerGerbang(nilai) {
  if (nilai === "LOLOS") return Halaman.stikel("LOLOS", "selesai");
  if (nilai === "DITAHAN") return Halaman.stikel("DITAHAN", "emas");
  return Halaman.stikel("BELUM", "rencana");
}

function tabel(judul, kepala, baris) {
  var H = Halaman, gulir = H.el("div", "tabel-gulir"), t = H.el("table", "tabel kesiapan__tabel");
  t.appendChild(H.el("caption", "visually-hidden", judul));
  var th = H.el("thead"), htr = H.el("tr");
  kepala.forEach(function (k) {
    var sel = H.el("th", null, k);
    sel.scope = "col";
    htr.appendChild(sel);
  });
  th.appendChild(htr);
  t.appendChild(th);
  var tb = H.el("tbody");
  baris.forEach(function (b) { tb.appendChild(b); });
  t.appendChild(tb);
  gulir.appendChild(t);
  return gulir;
}

/* hitungan fakta satu dimensi -> baris teks; null = belum ada sumber angka pada register */
function faktaDimensi(f) {
  if (!f) return null;
  if (f.butir_lolos) {
    var b = f.bukti_terverifikasi;
    return [f.butir_lolos.total ? dari(f.butir_lolos.n, f.butir_lolos.total, "butir lolos tiga gerbang")
                                 : "butir permintaan belum tercatat pada register",
            b && b.total ? dari(b.n, b.total, "bukti terverifikasi") : "bukti belum tercatat pada register"];
  }
  if (f.butir_ber_pj) {
    return [f.butir_ber_pj.total ? dari(f.butir_ber_pj.n, f.butir_ber_pj.total, "butir dengan PJ tercatat")
                                 : "butir permintaan belum tercatat pada register"];
  }
  if ("entri_permintaan" in f) {
    return [f.entri_permintaan ? ribuan(f.entri_permintaan) + " entri register permintaan BPK"
                               : "entri permintaan belum tercatat pada register"];
  }
  if (f.gap) {
    return [Halaman.tingkat.map(function (x) { return ribuan(f.gap[x] || 0) + " " + KATA_TINGKAT[x]; }).join(" · ") + " (fase berjalan)"];
  }
  return null;
}

Halaman.daftarBagian({
  id: "kesiapan",
  tab: "ringkasan",
  awal: true,
  render: function (H, p) {
    var d = H.blok("kesiapan") || {}, k = H.kunci("kesiapan") || {};
    var u = d.pemeriksaan || {}, c = d.checklist || {}, bs = d.belum_siap || {}, peran = d.peran || [];
    var dimensi = d.dimensi || [];
    var gap = ((dimensi.filter(function (x) { return x.nama === "Risiko"; })[0] || {}).fakta || {}).gap || {};
    p.classList.add("kesiapan");
    var h = H.judul("Kesiapan pemeriksaan langsung", "papan-periksa");
    h.id = "kesiapan-judul";
    p.setAttribute("aria-labelledby", "kesiapan-judul");
    p.appendChild(h);

    /* A. rentang pemeriksaan langsung + label kejujuran */
    var bar = H.el("p", "kesiapan__rentang");
    if (u.ada) {
      bar.appendChild(H.el("strong", null, "Pemeriksaan langsung di satker: " + rentangTeks(u)));
      bar.appendChild(document.createTextNode(" "));
      bar.appendChild(u.resmi ? H.stikel("resmi - ada surat BPK", "selesai", "centang")
                             : H.stikel("rencana internal - belum ada surat resmi BPK", "rencana", "jam"));
    } else {
      bar.appendChild(H.ikon("kalender"));
      bar.appendChild(document.createTextNode(rentangTeks(u)));
    }
    p.appendChild(bar);

    /* keadaan sekarang: empat angka fakta */
    var f = H.el("dl", "kesiapan__fakta");
    fakta(f, "Checklist kesiapan akhir",
          c.terpasang ? "Siap " + c.siap + " dari " + c.total : "belum tercatat pada register",
          c.terpasang ? (c.per_kelompok || []).map(function (x) { return x.kelompok + " " + x.siap + " dari " + x.total; }).join(" · ")
                      : c.total + " indikator belum dinilai di register");
    fakta(f, "Butir permintaan dokumen BPK",
          bs.total ? dari(bs.total - bs.butir, bs.total, "butir lolos tiga gerbang") : "belum tercatat pada register",
          bs.total ? (bs.butir ? ribuan(bs.butir) + " butir belum lolos" : "semua butir sudah lolos") : null);
    fakta(f, "Gap tinggi terbuka",
          bs.gap_tinggi == null ? "belum tercatat pada register" : ribuan(bs.gap_tinggi),
          bs.gap_tinggi == null ? null : "dari " + ribuan(H.jumlahGap(gap)) + " gap pada fase berjalan");
    fakta(f, "Peran dengan nama pada register",
          peran.length ? dari(peran.filter(function (x) { return x.terpetakan; }).length, peran.length, "peran") : "belum tercatat",
          "dua belas peran pada naskah pemilik");
    p.appendChild(f);

    /* D. daftar hal yang belum siap - keadaan sebenarnya lebih dahulu; lipatan tertutup bawaan supaya halaman tetap ringkas */
    var belum = lipat("belum", "Hal yang belum siap",
                      bs.total ? ribuan(bs.butir) + " butir · " + ribuan(bs.gap_tinggi || 0) + " gap tinggi" : null, false);
    if (!bs.total) {
      belum.appendChild(H.kosong("Butir permintaan dokumen belum tercatat pada register.", "daftar"));
    } else if (!bs.butir && !bs.gap_tinggi) {
      belum.appendChild(H.kosong("Semua butir permintaan dokumen sudah lolos tiga gerbang dan tidak ada gap tinggi terbuka.", "centang"));
    } else {
      if (bs.butir) {
        belum.appendChild(H.el("p", "kesiapan__kalimat", ribuan(bs.butir) + " dari " + ribuan(bs.total) +
          " butir permintaan dokumen BPK belum lolos tiga gerbang (fase 1, fase 2, cek KOORD)."));
        if (k.butir && k.butir.length) {
          belum.appendChild(tabel("Butir permintaan dokumen yang belum lolos tiga gerbang",
            ["Butir", "Kamar"].concat(GERBANG.map(function (g) { return g[1]; })),
            k.butir.map(function (x) {
              var tr = H.el("tr"), utama = H.el("div");
              utama.appendChild(H.el("span", "kode", "No. " + x.no));
              utama.appendChild(H.el("div", null, x.nama));
              tr.appendChild(H.sel(utama, "utama", "Butir"));
              tr.appendChild(H.sel(x.kamar, "kode", "Kamar"));
              GERBANG.forEach(function (g) { tr.appendChild(H.sel(stikerGerbang(x[g[0]]), null, g[1])); });
              return tr;
            })));
        } else {
          belum.appendChild(H.kosong("Rincian butir terbuka setelah akses Anda diperiksa.", "kunci"));
        }
      }
      if (bs.gap_tinggi) {
        belum.appendChild(H.el("p", "kesiapan__kalimat", ribuan(bs.gap_tinggi) + " gap tinggi terbuka pada fase berjalan."));
        if (k.gap_tinggi && k.gap_tinggi.length) {
          var ul = H.el("ul", "kesiapan__gap");
          k.gap_tinggi.forEach(function (g) {
            var li = H.el("li");
            li.appendChild(H.stikel(H.namaKategori(g.kategori), "terlambat", "peringatan"));
            li.appendChild(H.el("span", null, g.untuk_tim));
            ul.appendChild(li);
          });
          belum.appendChild(ul);
        } else {
          belum.appendChild(H.kosong("Ringkasan gap terbuka setelah akses Anda diperiksa.", "kunci"));
        }
      }
    }
    p.appendChild(belum.parentNode);

    /* B. checklist kesiapan 16 indikator */
    var cek = lipat("cek", "Checklist kesiapan akhir", c.terpasang ? "Siap " + c.siap + " dari " + c.total : null, false);
    if (!c.terpasang) {
      cek.appendChild(H.kosong("Checklist belum tercatat pada register; daftar di bawah adalah daftar baku indikator dan belum dinilai.", "info"));
    }
    (c.per_kelompok || []).forEach(function (g) {
      var gh = H.el("h3", "kesiapan__kelompok");
      gh.appendChild(document.createTextNode(g.kelompok + " "));
      gh.appendChild(H.el("small", "kesiapan__kelompok-hitung",
                         c.terpasang ? "Siap " + g.siap + " dari " + g.total : "belum tercatat pada register"));
      cek.appendChild(gh);
      var ul2 = H.el("ol", "kesiapan__indikator");
      (c.indikator || []).forEach(function (x) {
        if (x.kelompok !== g.kelompok) return;
        var li = H.el("li");
        li.appendChild(H.el("span", "kesiapan__indikator-teks", x.teks));
        li.appendChild(!c.terpasang ? H.stikel("belum dinilai", "rencana")
                         : x.status === "SIAP" ? H.stikel("SIAP", "selesai") : H.stikel("BELUM", "rencana"));
        ul2.appendChild(li);
      });
      cek.appendChild(ul2);
    });
    p.appendChild(cek.parentNode);

    /* C. tujuh dimensi kesiapan dengan satu baris hitungan fakta */
    var dm = lipat("dimensi", "Tujuh dimensi kesiapan", null, false);
    dm.appendChild(tabel("Tujuh dimensi kesiapan dan hitungan dari register", ["Dimensi", "Keluaran kesiapan", "Hitungan dari register"],
      dimensi.map(function (x) {
        var tr = H.el("tr"), fak = faktaDimensi(x.fakta), sel;
        tr.appendChild(H.sel(H.el("span", "kode", x.nama), "utama", "Dimensi"));
        tr.appendChild(H.sel(x.keluaran, null, "Keluaran kesiapan"));
        if (fak) {
          sel = H.el("div", "kesiapan__fakta-baris");
          fak.forEach(function (t) { sel.appendChild(H.el("div", null, t)); });
        } else {
          sel = H.el("span", "kesiapan__belum", "belum ada sumber angka pada register");
        }
        tr.appendChild(H.sel(sel, null, "Hitungan dari register"));
        return tr;
      })));
    dm.appendChild(H.el("p", "bilah-hint kesiapan__catatan", "Hitungan dibaca dari register saat halaman diperbarui. " +
      "Dimensi tanpa sumber angka pada register tidak berarti belum dikerjakan."));
    p.appendChild(dm.parentNode);

    /* C. tanggung jawab per peran - nama hanya bila peta register menulis jabatan itu */
    var petakan = peran.filter(function (x) { return x.terpetakan; }).length;
    var pr = lipat("peran", "Tanggung jawab per peran", peran.length ? petakan + " dari " + peran.length + " terpetakan" : null, false);
    pr.appendChild(H.el("p", "bilah-hint kesiapan__catatan", d.catatan_peran || ""));
    if (peran.length) {
      pr.appendChild(tabel("Dua belas peran dan hal yang harus dikuasai", ["Peran", "Hal yang harus dikuasai", "Nama pada register"],
        peran.map(function (x) {
          var tr = H.el("tr"), nama, sel;
          var orang = ((k.peran || []).filter(function (y) { return y.peran === x.peran; })[0] || {}).orang || [];
          tr.appendChild(H.sel(x.peran, "utama", "Peran"));
          tr.appendChild(H.sel(x.harus, null, "Hal yang harus dikuasai"));
          if (x.terpetakan && orang.length) {
            nama = H.el("div", "kesiapan__orang");
            orang.forEach(function (o, i) {
              if (i) nama.appendChild(document.createTextNode("; "));
              nama.appendChild(H.el("span", "kesiapan__nama", o.nama));
              nama.appendChild(H.el("small", null, " (" + o.label.join("; ") + ")"));
            });
            sel = nama;
          } else {
            sel = H.el("span", "kesiapan__belum", x.terpetakan ? "terbuka setelah akses diperiksa" : "belum terpetakan");
          }
          tr.appendChild(H.sel(sel, null, "Nama pada register"));
          return tr;
        })));
      pr.appendChild(H.el("p", "bilah-hint kesiapan__catatan", "Belum terpetakan = peta register belum menulis jabatan itu; nama tidak dikarang."));
    }
    p.appendChild(pr.parentNode);

    var nsk = (d.naskah || {}).halaman || {};
    var ket = H.el("p", "bilah-hint kesiapan__sumber");
    ket.appendChild(H.ikon("info"));
    ket.appendChild(document.createTextNode("Teks dimensi, peran, dan indikator dikutip apa adanya dari naskah pemilik " +
      ((d.naskah || {}).nama || "Handout Kesiapan Pemeriksaan BPK 2026") + " (halaman " +
      [nsk.dimensi, nsk.peran, nsk.indikator].filter(Boolean).join(", ") + ")."));
    p.appendChild(ket);
  }
});
