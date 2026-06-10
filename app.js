/* =========================================
   API SHEETDB
========================================= */

const API_DETAIL =
"https://api.apispreadsheets.com/data/3dyEmAqxKtE4yOQq/";

const API_SUMMARY =
"https://api.apispreadsheets.com/data/SSpNTusV0NyTp5dX/";

/* =========================================
   LOCAL STORAGE
========================================= */

let sales =
JSON.parse(
localStorage.getItem("sales")
) || [];

let saldo =
JSON.parse(
localStorage.getItem("saldo")
) || {

    fazzpay: 0,
    kuota: 0,
    pulsa: 0

};

let saldoHistory =
JSON.parse(
localStorage.getItem(
"saldoHistory"
)
) || [];

/* =========================================
   FORMAT RUPIAH
========================================= */

function rupiah(nominal){

    return "Rp " +

    Number(
        nominal || 0
    ).toLocaleString(
        "id-ID",
        {

            minimumFractionDigits:2,
            maximumFractionDigits:2

        }
    );

}

/* =========================================
   PINDAH HALAMAN
========================================= */

function show(id){

    document
    .querySelectorAll(
        ".page"
    )
    .forEach(page=>{

        page.classList.remove(
            "active"
        );

    });

    const halaman =
    document.getElementById(
        id
    );

    if(halaman){

        halaman.classList.add(
            "active"
        );

    }

    render();

}

/* =========================================
   SIMPAN DATA
========================================= */

function saveData(){

    localStorage.setItem(
        "sales",
        JSON.stringify(sales)
    );

    localStorage.setItem(
        "saldo",
        JSON.stringify(saldo)
    );

    localStorage.setItem(
        "saldoHistory",
        JSON.stringify(
            saldoHistory
        )
    );

}
/* =========================================
   TAMBAH SALDO
========================================= */

function tambahSaldoForm(){

    const type =
    document.getElementById(
        "saldoType"
    ).value;

    const nominal =
    Number(
        document.getElementById(
            "saldoNominal"
        ).value
    );

    if(
        !nominal ||
        nominal <= 0
    ){

        alert(
            "Nominal tidak valid"
        );

        return;

    }

    saldo[type] += nominal;

    saldoHistory.push({

        waktu:
        new Date()
        .toLocaleString(),

        jenis:type,

        nominal:nominal

    });

    saveData();

    document.getElementById(
        "saldoNominal"
    ).value = "";

    render();

}

/* =========================================
   RENDER RIWAYAT SALDO
========================================= */

function renderSaldoHistory(){

    const container =
    document.getElementById(
        "saldoHistoryList"
    );

    if(!container){
        return;
    }

    let html = "";

    saldoHistory
    .slice()
    .reverse()
    .forEach(item=>{

        html +=
        `
        <div class="item">

            <b>
            ${item.jenis.toUpperCase()}
            </b>

            <br>

            ${item.waktu}

            <br>

            Tambah Saldo :

            ${rupiah(
                item.nominal
            )}

        </div>
        `;

    });

    if(
        saldoHistory.length === 0
    ){

        html =
        `
        <div class="item">

        Belum ada
        riwayat saldo

        </div>
        `;

    }

    container.innerHTML =
    html;

}
/* =========================================
   TAMBAH PENJUALAN
========================================= */

function addSale(){

    const kategori =
    document.getElementById(
        "kategori"
    ).value;

    const metode =
    document.getElementById(
        "metode"
    ).value;

    const nama =
    document.getElementById(
        "nama"
    ).value;

    const modal =
    Number(
        document.getElementById(
            "modal"
        ).value
    );

    const jual =
    Number(
        document.getElementById(
            "jual"
        ).value
    );

    const qty =
    Number(
        document.getElementById(
            "qty"
        ).value
    );

    if(
        !kategori ||
        !nama ||
        !modal ||
        !jual ||
        !qty
    ){

        alert(
            "Lengkapi data terlebih dahulu"
        );

        return;

    }

    const totalModal =
    modal * qty;

    let metodeFinal =
    metode;

    /* =====================
       ELEKTRIK
    ===================== */

    if(
        kategori ===
        "elektrik"
    ){

        if(!metode){

            alert(
                "Pilih sumber saldo"
            );

            return;

        }

        if(
            metode ===
            "kuota"
        ){

            if(
                saldo.kuota <
                totalModal
            ){

                alert(
                    "Saldo Kuota tidak cukup"
                );

                return;

            }

            saldo.kuota -=
            totalModal;

        }

        if(
            metode ===
            "pulsa"
        ){

            if(
                saldo.pulsa <
                totalModal
            ){

                alert(
                    "Saldo Pulsa tidak cukup"
                );

                return;

            }

            saldo.pulsa -=
            totalModal;

        }

    }

    /* =====================
       TRANSFER
    ===================== */

    if(
        kategori ===
        "tf"
    ){

        metodeFinal =
        "fazzpay";

        if(
            saldo.fazzpay <
            totalModal
        ){

            alert(
                "Saldo Fazzpay tidak cukup"
            );

            return;

        }

        saldo.fazzpay -=
        totalModal;

    }

    const profit =
    (jual - modal)
    * qty;

    const data = {

        waktu:
        new Date()
        .toLocaleString(),

        kategori:
        kategori,

        metode:
        metodeFinal,

        nama:
        nama,

        modal:
        modal,

        jual:
        jual,

        qty:
        qty,

        total_modal:
        totalModal,

        total_jual:
        jual * qty,

        profit:
        profit

    };

    sales.push(data);

    saveData();

    kirimDetail(data);

    document.getElementById(
        "nama"
    ).value = "";

    document.getElementById(
        "modal"
    ).value = "";

    document.getElementById(
        "jual"
    ).value = "";

    document.getElementById(
        "qty"
    ).value = "1";

    render();

}

/* =========================================
   KIRIM DETAIL KE SHEET
========================================= */

function kirimDetail(data){

    fetch(
        API_DETAIL,
        {

            method:"POST",

            headers:{
                "Content-Type":
                "application/json"
            },

            body:JSON.stringify({

                data:data

            })

        }

    )
    .catch(err=>{

        console.log(
            "Gagal kirim detail",
            err
        );

    });

}
/* =========================================
   HAPUS PENJUALAN
========================================= */

function hapusPenjualan(index){

    if(
        !confirm(
            "Hapus transaksi ini?"
        )
    ){
        return;
    }

    sales.splice(
        index,
        1
    );

    saveData();

    render();

}

/* =========================================
   RENDER DASHBOARD
========================================= */

function renderDashboard(){

    const fazz =
    document.getElementById(
        "fazz"
    );

    const kuota =
    document.getElementById(
        "kuota"
    );

    const pulsa =
    document.getElementById(
        "pulsa"
    );

    if(fazz){
        fazz.innerText =
        rupiah(
            saldo.fazzpay
        );
    }

    if(kuota){
        kuota.innerText =
        rupiah(
            saldo.kuota
        );
    }

    if(pulsa){
        pulsa.innerText =
        rupiah(
            saldo.pulsa
        );
    }

}

/* =========================================
   RENDER PENJUALAN
========================================= */

function renderSales(){

    let totalModal = 0;
    let totalProfit = 0;
    let totalOmset = 0;

    let html = "";

    sales.forEach(
    (item,index)=>{

        totalModal +=
        Number(
            item.total_modal || 0
        );

        totalProfit +=
        Number(
            item.profit || 0
        );

        totalOmset +=
        Number(
            item.total_jual || 0
        );

        html +=
        `
        <div class="item">

            <b>
            ${item.nama}
            </b>

            <br>

            Kategori :
            ${item.kategori}

            <br>

            Metode :
            ${item.metode}

            <br>

            Qty :
            ${item.qty}

            <br>

            Modal :
            ${rupiah(
                item.modal
            )}

            <br>

            Harga Jual :
            ${rupiah(
                item.jual
            )}

            <br>

            Total Modal :
            ${rupiah(
                item.total_modal
            )}

            <br>

            Total Jual :
            ${rupiah(
                item.total_jual
            )}

            <br>

            Profit :
            ${rupiah(
                item.profit
            )}

            <br>

            Waktu :
            ${item.waktu}

            <br><br>

            <button
            onclick="hapusPenjualan(${index})">

            Hapus

            </button>

        </div>
        `;

    });

    const salesList =
    document.getElementById(
        "salesList"
    );

    if(salesList){

        salesList.innerHTML =
        html ||
        `
        <div class="item">

        Belum ada
        transaksi

        </div>
        `;

    }

    document.getElementById(
        "salesCount"
    ).innerText =
    sales.length;

    document.getElementById(
        "totalSales"
    ).innerText =
    sales.length;

    document.getElementById(
        "totalModal"
    ).innerText =
    rupiah(
        totalModal
    );

    document.getElementById(
        "totalProfit"
    ).innerText =
    rupiah(
        totalProfit
    );

    document.getElementById(
        "totalOmset"
    ).innerText =
    rupiah(
        totalOmset
    );

    document.getElementById(
        "dashboardModal"
    ).innerText =
    rupiah(
        totalModal
    );

    document.getElementById(
        "dashboardProfit"
    ).innerText =
    rupiah(
        totalProfit
    );

    document.getElementById(
        "dashboardOmset"
    ).innerText =
    rupiah(
        totalOmset
    );

}
/* =========================================
   RENDER SEMUA
========================================= */

function render(){

    renderDashboard();

    renderSales();

    renderSaldoHistory();

}

/* =========================================
   HITUNG TOTAL PENJUALAN
========================================= */

function getTotalPenjualan(){

    return sales.length;

}

/* =========================================
   HITUNG TOTAL MODAL
========================================= */

function getTotalModal(){

    let total = 0;

    sales.forEach(item=>{

        total += Number(
            item.total_modal || 0
        );

    });

    return total;

}

/* =========================================
   HITUNG TOTAL OMSET
========================================= */

function getTotalOmset(){

    let total = 0;

    sales.forEach(item=>{

        total += Number(
            item.total_jual || 0
        );

    });

    return total;

}

/* =========================================
   HITUNG TOTAL PROFIT
========================================= */

function getTotalProfit(){

    let total = 0;

    sales.forEach(item=>{

        total += Number(
            item.profit || 0
        );

    });

    return total;

}

/* =========================================
   AMBIL DATA SALDO
========================================= */

function getSaldoSummary(){

    return {

        fazzpay:
        saldo.fazzpay,

        kuota:
        saldo.kuota,

        pulsa:
        saldo.pulsa

    };

}
/* =========================================
   TUTUP TOKO
========================================= */

function closeStore(){

    if(
        sales.length === 0
    ){

        alert(
            "Belum ada transaksi"
        );

        return;

    }

    const summary = {

        tanggal:
        new Date()
        .toLocaleString(),

        total_penjualan:
        getTotalPenjualan(),

        total_modal:
        getTotalModal(),

        total_harga_jual:
        getTotalOmset(),

        total_profit:
        getTotalProfit(),

        saldo_fazzpay:
        saldo.fazzpay,

        saldo_kuota:
        saldo.kuota,

        saldo_pulsa:
        saldo.pulsa

    };

    fetch(
        API_SUMMARY,
        {

            method:"POST",

            headers:{
                "Content-Type":
                "application/json"
            },

            body:JSON.stringify({

                data:summary

            })

        }

    )

    .then(()=>{

        const result =
        document.getElementById(
            "result"
        );

        if(result){

            result.innerHTML =

            "<h3>Laporan Tutup Toko</h3>" +

            "<p>Total Transaksi : " +
            summary.total_penjualan +
            "</p>" +

            "<p>Total Modal : " +
            rupiah(
                summary.total_modal
            ) +
            "</p>" +

            "<p>Total Harga Jual : " +
            rupiah(
                summary.total_harga_jual
            ) +
            "</p>" +

            "<p>Total Profit : " +
            rupiah(
                summary.total_profit
            ) +
            "</p>" +

            "<p>Saldo Fazzpay : " +
            rupiah(
                summary.saldo_fazzpay
            ) +
            "</p>" +

            "<p>Saldo Kuota : " +
            rupiah(
                summary.saldo_kuota
            ) +
            "</p>" +

            "<p>Saldo Pulsa : " +
            rupiah(
                summary.saldo_pulsa
            ) +
            "</p>" +

            "<p><b>Data berhasil dikirim ke Sheet Summary</b></p>" +

            "<p><b>Data penjualan berhasil dihapus</b></p>";

        }

        sales = [];

        saveData();

        render();

    })

    .catch(err=>{

        console.log(err);

        alert(
            "Gagal mengirim data ke Sheet Summary"
        );

    });

}

/* =========================================
   LOAD PERTAMA
========================================= */

render();