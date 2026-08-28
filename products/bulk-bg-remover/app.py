"""Bulk Background Remover - simple desktop GUI.

One-time-purchase tool: pick a folder of product photos, remove the
background from all of them in one click, save the results. Runs fully
offline after the first launch (the AI model is downloaded once).
"""

import os
import queue
import threading
import tkinter as tk
from tkinter import filedialog, messagebox, ttk

from processor import process_folder

APP_TITLE = "Bulk Background Remover"

BG_OPTIONS = {
    "خلفية شفافة (PNG)": None,
    "خلفية بيضاء (JPG)": (255, 255, 255),
    "خلفية سوداء (JPG)": (0, 0, 0),
}


class App(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title(APP_TITLE)
        self.geometry("560x420")
        self.resizable(False, False)

        self.input_dir = tk.StringVar()
        self.output_dir = tk.StringVar()
        self.bg_choice = tk.StringVar(value=list(BG_OPTIONS.keys())[0])
        self.status_text = tk.StringVar(value="اختار فولدر الصور وابدأ.")

        self._event_queue: "queue.Queue[tuple]" = queue.Queue()
        self._worker: threading.Thread | None = None

        self._build_ui()
        self.after(100, self._poll_queue)

    def _build_ui(self):
        pad = {"padx": 12, "pady": 8}

        title = tk.Label(self, text=APP_TITLE, font=("Segoe UI", 16, "bold"))
        title.pack(**pad)

        # Input folder row
        row1 = tk.Frame(self)
        row1.pack(fill="x", **pad)
        tk.Label(row1, text="فولدر الصور:", width=14, anchor="e").pack(side="right")
        tk.Entry(row1, textvariable=self.input_dir, state="readonly").pack(
            side="right", fill="x", expand=True, padx=6
        )
        tk.Button(row1, text="اختار...", command=self._choose_input).pack(side="right")

        # Output folder row
        row2 = tk.Frame(self)
        row2.pack(fill="x", **pad)
        tk.Label(row2, text="حفظ النتائج في:", width=14, anchor="e").pack(side="right")
        tk.Entry(row2, textvariable=self.output_dir, state="readonly").pack(
            side="right", fill="x", expand=True, padx=6
        )
        tk.Button(row2, text="اختار...", command=self._choose_output).pack(side="right")

        # Background choice
        row3 = tk.Frame(self)
        row3.pack(fill="x", **pad)
        tk.Label(row3, text="نوع الخلفية:", width=14, anchor="e").pack(side="right")
        combo = ttk.Combobox(
            row3,
            textvariable=self.bg_choice,
            values=list(BG_OPTIONS.keys()),
            state="readonly",
        )
        combo.pack(side="right", fill="x", expand=True, padx=6)

        # Start button
        self.start_btn = tk.Button(
            self,
            text="ابدأ المعالجة",
            command=self._start,
            font=("Segoe UI", 12, "bold"),
            bg="#2e7d32",
            fg="white",
            height=2,
        )
        self.start_btn.pack(fill="x", **pad)

        # Progress bar
        self.progress = ttk.Progressbar(self, mode="determinate")
        self.progress.pack(fill="x", padx=12, pady=(0, 8))

        # Status label
        tk.Label(self, textvariable=self.status_text, anchor="w", justify="right").pack(
            fill="x", padx=12
        )

        # Log box
        self.log = tk.Text(self, height=10, state="disabled")
        self.log.pack(fill="both", expand=True, padx=12, pady=8)

    def _choose_input(self):
        path = filedialog.askdirectory(title="اختار فولدر الصور")
        if path:
            self.input_dir.set(path)
            if not self.output_dir.get():
                self.output_dir.set(os.path.join(path, "output"))

    def _choose_output(self):
        path = filedialog.askdirectory(title="اختار فولدر حفظ النتائج")
        if path:
            self.output_dir.set(path)

    def _log(self, msg: str):
        self.log.configure(state="normal")
        self.log.insert("end", msg + "\n")
        self.log.see("end")
        self.log.configure(state="disabled")

    def _start(self):
        if self._worker is not None and self._worker.is_alive():
            return
        in_dir = self.input_dir.get()
        out_dir = self.output_dir.get()
        if not in_dir:
            messagebox.showerror(APP_TITLE, "من فضلك اختار فولدر الصور الأول.")
            return
        if not out_dir:
            out_dir = os.path.join(in_dir, "output")
            self.output_dir.set(out_dir)

        self.start_btn.configure(state="disabled", text="جاري المعالجة...")
        self.progress.configure(value=0)
        self.status_text.set("جاري تجهيز الأداة (أول مرة بتاخد وقت أطول)...")
        self.log.configure(state="normal")
        self.log.delete("1.0", "end")
        self.log.configure(state="disabled")

        bg_color = BG_OPTIONS[self.bg_choice.get()]

        self._worker = threading.Thread(
            target=self._run_processing, args=(in_dir, out_dir, bg_color), daemon=True
        )
        self._worker.start()

    def _run_processing(self, in_dir, out_dir, bg_color):
        def progress_cb(done, total, name):
            self._event_queue.put(("progress", done, total, name))

        try:
            result = process_folder(in_dir, out_dir, bg_color, progress_cb)
            self._event_queue.put(("done", result))
        except Exception as exc:  # noqa: BLE001
            self._event_queue.put(("error", str(exc)))

    def _poll_queue(self):
        try:
            while True:
                event = self._event_queue.get_nowait()
                kind = event[0]
                if kind == "progress":
                    _, done, total, name = event
                    self.progress.configure(maximum=total, value=done)
                    self.status_text.set(f"جاري المعالجة {done}/{total}")
                    self._log(f"[{done}/{total}] {name}")
                elif kind == "done":
                    result = event[1]
                    self.start_btn.configure(state="normal", text="ابدأ المعالجة")
                    if result.total == 0:
                        self.status_text.set("مفيش صور في الفولدر ده.")
                    else:
                        self.status_text.set(
                            f"خلص! {result.succeeded}/{result.total} صورة اتظبطت."
                        )
                        for name, err in result.failed:
                            self._log(f"فشل: {name} - {err}")
                        messagebox.showinfo(
                            APP_TITLE,
                            f"تمت معالجة {result.succeeded} من {result.total} صورة.\n"
                            f"النتائج في: {self.output_dir.get()}",
                        )
                elif kind == "error":
                    self.start_btn.configure(state="normal", text="ابدأ المعالجة")
                    self.status_text.set("حصل خطأ.")
                    messagebox.showerror(APP_TITLE, event[1])
        except queue.Empty:
            pass
        self.after(100, self._poll_queue)


if __name__ == "__main__":
    App().mainloop()
