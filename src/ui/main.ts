
// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render

import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";

import {
  listAvailable,
  addItem,
  borrowItem,
  returnItem,
  removeItem,
} from "../domain/borrowRules";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------

const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");

if (!(list instanceof HTMLUListElement)) throw new Error("ไม่พบ <ul id=\"equipment-list\">");
if (!(summary instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"summary\">");
if (!(message instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"message\">");

// CP6: หา #add-form และ #new-name

const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");

if (!(form instanceof HTMLFormElement)) throw new Error("ไม่พบ <form id=\"add-form\">");
if (!(input instanceof HTMLInputElement)) throw new Error("ไม่พบ <input id=\"new-name\">");

// ---------- state ----------

let items: Equipment[] = loadItems();

// ---------- แสดงข้อความ ----------

const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------

const render = (current: readonly Equipment[]): void => {

  // 1. ล้างรายการเก่า
  list.replaceChildren();

  // 2. วนอ่านอุปกรณ์
  for (const item of current) {

    const li = document.createElement("li");

    // สร้างข้อความชื่อและสถานะ
    const span = document.createElement("span");

    if (item.status === "available") {
      span.textContent = `${item.name} · ว่าง`;
    } else {
      span.textContent = `${item.name} · ${item.borrowedBy} ยืม`;
    }

    // สร้างปุ่มยืมหรือคืน
    const actionButton = document.createElement("button");

    actionButton.textContent =
      item.status === "available" ? "ยืม" : "คืน";

    actionButton.dataset.id = String(item.id);

    actionButton.dataset.action =
      item.status === "available" ? "borrow" : "return";

    // สร้างปุ่มลบ
    const removeButton = document.createElement("button");

    removeButton.textContent = "ลบ";
    removeButton.dataset.id = String(item.id);
    removeButton.dataset.action = "remove";

    // รวม Element
    li.append(span, actionButton, removeButton);

    // เพิ่ม li ลงใน list
    list.append(li);
  }

  // แสดงจำนวนอุปกรณ์และจำนวนที่ว่าง
  summary.textContent =
    `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${listAvailable(current).length}`;
};

// ---------- CP6 event ----------

// ฟอร์มเพิ่มอุปกรณ์
form.addEventListener("submit", (event) => {

  event.preventDefault();

  try {
    items = addItem(items, input.value);

    saveItems(items);

    render(items);

    input.value = "";

    showMessage("เพิ่มอุปกรณ์สำเร็จ", "info");

  } catch (err) {
    showMessage(
      err instanceof Error ? err.message : "เกิดข้อผิดพลาด"
    );
  }

});

// ปุ่มยืม คืน และลบ
list.addEventListener("click", (event) => {

  const button = event.target;

  if (!(button instanceof HTMLButtonElement)) {
    return;
  }

  const id = Number(button.dataset.id);

  if (!Number.isInteger(id)) {
    return;
  }

  try {

    switch (button.dataset.action) {

      case "borrow":
        items = borrowItem(items, id, USER_ID);
        break;

      case "return":
        items = returnItem(items, id);
        break;

      case "remove":
        items = removeItem(items, id);
        break;

      default:
        return;
    }

    saveItems(items);

    render(items);

    showMessage("");

  } catch (err) {
    showMessage(
      err instanceof Error ? err.message : "เกิดข้อผิดพลาด"
    );
  }

});

// ---------- เริ่มต้นโปรแกรม ----------

render(items);

showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
