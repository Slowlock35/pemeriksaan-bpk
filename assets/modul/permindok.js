/* Modul Permintaan dokumen BPK — View.
 * Model terbuka (data.json -> modul.permindok): jumlah butir permintaan dokumen BPK, butir yang dokumennya sudah
 * tersalin ke folder BPK, dan jumlah berkasnya.
 * Model terkunci (locked.bin -> modul.permindok): per butir — bagian, nama butir, kamar kerja, PJ, anggota, dan
 * keadaan penyalinannya. Rincian nama orang hanya terbuka dengan token petugas. */
Halaman.daftar({
  id: "permindok",
  judul: "Permintaan BPK",
  ikon: "dasbor",
  render: function (H, p) {
    var buka = H.blok("permindok") || {};
    var rinci = H.kunci("permindok");
    p.appendChild(H.judul("Permintaan dokumen BPK dan penanggung jawabnya", "dasbor"));

    var kartu = H.el("div", "kartu kartu--lebar");
    var kalimat = (buka.butir || 0) + " butir permintaan dokumen BPK pada berkas navigasi tim pemeriksa; " +
      (buka.dengan_dokumen || 0) + " butir dokumennya sudah tersalin ke folder BPK (" + (buka.berkas || 0) + " berkas); " +
      "progres pemenuhan " + (buka.progres_rata || 0) + "%";
    if (buka.belum_diputuskan) kalimat += "; penanggung jawab " + buka.belum_diputuskan + " butir belum diputuskan";
    kalimat += ".";
    kartu.appendChild(H.el("div", "bilah-hint", kalimat));
    if (!rinci) {
      kartu.appendChild(H.el("p", "bilah-hint", "Rincian butir, penanggung jawab, dan anggotanya terbuka bila halaman dibuka lewat tautan pada pesan grup WAG."));
    }
    p.appendChild(kartu);
    if (!rinci) return;

    var gulir = H.el("div", "tabel-gulir");
    var t = H.el("table", "tabel");
    t.appendChild(H.el("caption", "visually-hidden", "Butir permintaan dokumen BPK, penanggung jawab, anggota, dan keadaan penyalinan"));
    var hr = H.el("tr");
    ["No", "Bagian", "Nama butir", "Kamar kerja", "Penanggung jawab", "Anggota", "Progres", "Keadaan"].forEach(function (h) {
      var th = H.el("th", null, h);
      th.scope = "col";
      hr.appendChild(th);
    });
    var kepala = H.el("thead");
    kepala.appendChild(hr);
    t.appendChild(kepala);
    var badan = H.el("tbody");
    (rinci.butir || []).forEach(function (b) {
      var tr = H.el("tr");
      tr.appendChild(H.sel(H.el("td", null, b.no), "utama", "No"));
      tr.appendChild(H.sel(H.el("td", null, b.bagian || "-"), "", "Bagian"));
      var td1 = H.el("td");
      td1.appendChild(H.el("div", null, b.nama));
      tr.appendChild(H.sel(td1, "", "Nama butir"));
      tr.appendChild(H.sel(H.el("td", null, b.kamar || "-"), "", "Kamar kerja"));
      var pj = H.el("td");
      if (b.pj) {
        pj.appendChild(H.el("div", null, b.pj));
      } else {
        pj.appendChild(H.el("div", "bilah-hint", "belum diputuskan"));
      }
      tr.appendChild(H.sel(pj, "", "Penanggung jawab"));
      tr.appendChild(H.sel(H.el("td", null, b.anggota || "-"), "", "Anggota"));
      var prog = H.el("td");
      prog.appendChild(H.el("div", null, (b.progres || 0) + "%"));
      prog.appendChild(H.el("div", "bilah-hint", b.tahap || ""));
      tr.appendChild(H.sel(prog, "", "Progres"));
      tr.appendChild(H.sel(H.el("td", null, b.terkirim ? "sudah tersalin ke folder BPK (" + b.terkirim + " berkas)" : "belum tersalin ke folder BPK"), "", "Keadaan"));
      badan.appendChild(tr);
    });
    t.appendChild(badan);
    gulir.appendChild(t);
    p.appendChild(gulir);
  }
});
