import tkinter as tk
from tkinter import ttk

class KnowledgeBaseEditor(tk.Tk):
    def __init__(self):
        super().__init__()
        
        self.title("Классификатор музыкальных композиций")
        self.geometry("1000x700")
        self.configure(bg="#e0e0e0")
        
        # Настройка шрифтов и цветов
        self.font_main = ("Arial", 11)
        self.font_header = ("Arial", 12, "bold")
        self.color_bg = "#e0e0e0"
        self.color_dark_grey = "#999999"
        self.color_light_grey = "#cccccc"
        self.color_blue_active = "#3b00ff"
        
        # --- ДАННЫЕ ДЛЯ ИНТЕРФЕЙСА ---
        self.properties = [
            "Танцевальность", "Энергичность", "Преобладание речи",
            "Акустичность", "Инструментальность", "Громкость",
            "Темп", "Позитивность", "Живость", "Популярность"
        ]
        self.selected_property = "Танцевальность" # Выбранное свойство по умолчанию
        
        self.create_widgets()

    def create_widgets(self):
        # --- Шапка ---
        header_frame = tk.Frame(self, bg=self.color_light_grey, height=40, highlightbackground="black", highlightthickness=1)
        header_frame.pack(side=tk.TOP, fill=tk.X)
        header_frame.pack_propagate(False)
        tk.Label(header_frame, text="Редактор базы знаний", font=self.font_header, bg=self.color_light_grey).pack(pady=8)

        # --- Основной контейнер (Сетка 3 колонки) ---
        main_container = tk.Frame(self, bg=self.color_bg)
        main_container.pack(side=tk.TOP, fill=tk.BOTH, expand=True)
        
        main_container.columnconfigure(0, weight=1, uniform="col") 
        main_container.columnconfigure(1, weight=1, uniform="col") 
        main_container.columnconfigure(2, weight=3, uniform="col") 
        main_container.rowconfigure(0, weight=1)

        # --- КОЛОНКА 1: Левое меню (Статичное) ---
        col1 = tk.Frame(main_container, bg="white", highlightbackground="black", highlightthickness=1)
        col1.grid(row=0, column=0, sticky="nsew")
        self.create_cell(col1, "Жанры музыки", bg="white")
        self.create_cell(col1, "Свойства", bg="white")
        self.create_cell(col1, "Возможные значения", bg=self.color_blue_active, fg="black")
        self.create_cell(col1, "Описание свойств жанра", bg="white")
        self.create_cell(col1, "Значение для жанра", bg="white")
        tk.Frame(col1, bg="white").pack(fill=tk.BOTH, expand=True) # Пустое место
        tk.Label(col1, text="Проверить полноту знаний", font=self.font_main, bg="white", highlightbackground="black", highlightthickness=1).pack(side=tk.BOTTOM, fill=tk.X, ipady=10)

        # Фреймы для 2 и 3 колонок (мы будем их очищать и перерисовывать)
        self.col2_frame = tk.Frame(main_container, bg=self.color_light_grey, highlightbackground="black", highlightthickness=1)
        self.col2_frame.grid(row=0, column=1, sticky="nsew")
        
        self.col3_frame = tk.Frame(main_container, bg=self.color_bg, highlightbackground="black", highlightthickness=1)
        self.col3_frame.grid(row=0, column=2, sticky="nsew")

        # Первичная отрисовка динамических панелей
        self.render_properties_panel()
        self.render_values_panel()


    # === МЕТОДЫ ОБНОВЛЕНИЯ ИНТЕРФЕЙСА ===

    def on_property_click(self, prop_name):
        """Обработчик клика по свойству"""
        self.selected_property = prop_name
        self.render_properties_panel() # Перерисовываем список свойств (чтобы синим загорелось новое)
        self.render_values_panel()     # Перерисовываем правую часть под новое свойство


    def render_properties_panel(self):
        """Отрисовка средней колонки со списком свойств"""
        # 1. Очищаем все старые виджеты в колонке
        for widget in self.col2_frame.winfo_children():
            widget.destroy()

        self.create_cell(self.col2_frame, "Свойства", bg=self.color_dark_grey, font=self.font_header)
        
        # 2. Отрисовываем свойства
        for prop in self.properties:
            is_active = (prop == self.selected_property)
            bg_color = self.color_blue_active if is_active else self.color_dark_grey
            
            # Создаем фрейм и текст вручную, чтобы привязать к ним клик
            item_frame = tk.Frame(self.col2_frame, bg=bg_color, highlightbackground="black", highlightthickness=1)
            item_frame.pack(fill=tk.X)
            lbl = tk.Label(item_frame, text=prop, bg=bg_color, fg="black", font=self.font_main)
            lbl.pack(pady=10)
            
            # ПРИВЯЗКА СОБЫТИЯ КЛИКА (<Button-1> - это левая кнопка мыши)
            # Мы привязываем и к фрейму, и к тексту, чтобы клик срабатывал в любой точке ячейки
            item_frame.bind("<Button-1>", lambda event, p=prop: self.on_property_click(p))
            lbl.bind("<Button-1>", lambda event, p=prop: self.on_property_click(p))
            
        tk.Frame(self.col2_frame, bg=self.color_light_grey).pack(fill=tk.BOTH, expand=True) # Пустое место


    def render_values_panel(self):
        """Отрисовка правой рабочей области в зависимости от выбранного свойства"""
        # 1. Очищаем старые виджеты
        for widget in self.col3_frame.winfo_children():
            widget.destroy()

        # 2. Отрисовываем новые. Заголовок меняется в зависимости от выбора
        self.create_cell(self.col3_frame, f"Значения: {self.selected_property}", bg=self.color_dark_grey, font=self.font_header)
        
        # --- Блок текущего значения ---
        val_frame = tk.Frame(self.col3_frame, bg=self.color_light_grey, highlightbackground="black", highlightthickness=1)
        val_frame.pack(fill=tk.X)
        
        # Значение-заглушка. В реальном приложении тут будет подтягиваться значение из базы для конкретного свойства
        tk.Label(val_frame, text="[0.1; 0.95]", font=self.font_main, bg=self.color_light_grey).pack(side=tk.LEFT, padx=10, pady=10)
        
        btn_edit = tk.Button(val_frame, text="Изменить", bg="#ffff99", relief="ridge", font=self.font_main)
        btn_edit.pack(side=tk.RIGHT, padx=10, pady=5)
        
        btn_delete = tk.Button(val_frame, text="Удалить", bg="#ff9999", relief="ridge", font=self.font_main)
        btn_delete.pack(side=tk.RIGHT, padx=5, pady=5)

        tk.Frame(self.col3_frame, bg=self.color_bg).pack(fill=tk.BOTH, expand=True) # Пустое место

        # --- Блок добавления новых значений (Внизу справа) ---
        add_frame = tk.Frame(self.col3_frame, bg="white", highlightbackground="black", highlightthickness=1, height=150)
        add_frame.pack(side=tk.BOTTOM, fill=tk.X)
        add_frame.pack_propagate(False)
        
        tk.Label(add_frame, text="Вид значений", bg="white", font=self.font_main).place(x=20, y=10)
        
        type_frame = tk.Frame(add_frame, highlightbackground="black", highlightthickness=1)
        type_frame.place(x=20, y=35)
        tk.Label(type_frame, text="Целочисленные", bg="#a0a0a0", width=15, pady=5).pack(side=tk.LEFT)
        tk.Label(type_frame, text="Вещественные", bg=self.color_blue_active, fg="black", width=15, pady=5).pack(side=tk.LEFT)
        
        tk.Label(add_frame, text="От", bg="white", font=self.font_header).place(x=20, y=100)
        entry_from = ttk.Entry(add_frame, width=5, font=self.font_main)
        entry_from.insert(0, "0.0")
        entry_from.place(x=55, y=100)
        
        tk.Label(add_frame, text="До", bg="white", font=self.font_header).place(x=120, y=100)
        entry_to = ttk.Entry(add_frame, width=5, font=self.font_main)
        entry_to.insert(0, "0.0")
        entry_to.place(x=155, y=100)
        
        btn_add = tk.Button(add_frame, text="Добавить", bg="#66ff66", relief="ridge", font=("Arial", 11, "bold"), padx=10)
        btn_add.place(x=230, y=95)


    def create_cell(self, parent, text, bg="white", fg="black", font=None):
        """Вспомогательная функция для статических ячеек"""
        if font is None:
            font = self.font_main
        frame = tk.Frame(parent, bg=bg, highlightbackground="black", highlightthickness=1)
        frame.pack(fill=tk.X)
        lbl = tk.Label(frame, text=text, bg=bg, fg=fg, font=font)
        lbl.pack(pady=10)
        return frame

if __name__ == "__main__":
    app = KnowledgeBaseEditor()
    app.mainloop()