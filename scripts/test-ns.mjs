import { nsKunci, rapikanForecastItem, rapikanNoNs } from "../lib/forecast.js";

function assert(kondisi, pesan) {
  if (!kondisi) throw new Error(pesan);
}

assert(rapikanNoNs("ns-148466") === "NS148466", "ns-148466 harus jadi NS148466");
assert(rapikanNoNs("NS - 148466") === "NS148466", "NS - 148466 harus jadi NS148466");
assert(rapikanNoNs("ns148466") === "NS148466", "ns148466 harus jadi NS148466");
assert(rapikanNoNs("148466") === "NS148466", "angka saja harus jadi NS148466");
assert(rapikanNoNs("NS148466") === "NS148466", "format Printhink harus tetap");
assert(rapikanNoNs("NS-2026-001") === "NS2026001", "strip pada No NS harus dibuang");
assert(nsKunci("NS-148466") === nsKunci("NS148466"), "sesi lama berstrip harus cocok dengan format baru");
assert(nsKunci("148466") === "148466", "kunci angka harus sama");
assert(rapikanForecastItem({ noNs: "NS-150314", produk: "Lunch box" }).noNs === "NS150314", "forecast harus menyimpan No NS tanpa strip");

console.log("test-ns ok");
