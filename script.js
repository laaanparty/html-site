// Работа расписания, фильтров и формы без внешних сервисов.
(function () {
  "use strict";

  // Актуальный год в подвале.
  document.querySelectorAll("[data-year]").forEach(function (node) {
    node.textContent = String(new Date().getFullYear());
  });

  // Фильтр на странице расписания.
  var filterButtons = document.querySelectorAll(".filter-btn");
  var scheduleItems = document.querySelectorAll(".schedule-item");
  var emptyState = document.getElementById("schedule-empty");

  if (filterButtons.length && scheduleItems.length) {
    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var filter = button.getAttribute("data-filter");
        var visibleCount = 0;

        filterButtons.forEach(function (btn) {
          var active = btn === button;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-pressed", String(active));
        });

        scheduleItems.forEach(function (item) {
          var tags = (item.getAttribute("data-tags") || "").split(/\s+/);
          var show = filter === "all" || tags.indexOf(filter) !== -1;
          item.hidden = !show;
          if (show) visibleCount += 1;
        });

        if (emptyState) {
          emptyState.hidden = visibleCount !== 0;
        }
      });
    });
  }

  // Минимальная дата записи — сегодня.
  var dateInput = document.getElementById("date");
  if (dateInput) {
    var today = new Date();
    var localISO = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10);
    dateInput.min = localISO;
  }

  // Передача выбранного слота со страницы расписания в форму.
  var params = new URLSearchParams(window.location.search);
  var slotParam = params.get("slot");
  var programParam = params.get("program");
  var slotBox = document.getElementById("selected-slot");
  var slotInput = document.getElementById("slot-input");
  var printerSelect = document.getElementById("printer");

  if (slotParam && slotBox && slotInput) {
    slotBox.textContent = "Вы выбрали занятие: " + slotParam + ". Осталось указать контакты.";
    slotBox.hidden = false;
    slotInput.value = slotParam;
  }

  if (programParam && printerSelect) {
    var allowed = ["any", "fdm", "sla"];
    if (allowed.indexOf(programParam) !== -1) {
      printerSelect.value = programParam;
    }
  }

  // Формирование письма с заявкой (для статического хостинга GitHub Pages).
  var form = document.getElementById("signup-form");
  var status = document.getElementById("form-status");

  if (form && status) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var data = new FormData(form);
      var subject = "Запись на занятие в 3D-мастерскую — " + data.get("name");
      var lines = [
        "Здравствуйте! Хочу записаться на занятие.",
        "",
        "Имя: " + (data.get("name") || ""),
        "E-mail: " + (data.get("email") || ""),
        "Телефон: " + (data.get("tel") || "не указан"),
        "Желаемая дата: " + (data.get("date") || "не указана"),
        "Выбранный слот: " + (data.get("slot") || "не выбран"),
        "Технология: " + (printerSelect ? printerSelect.options[printerSelect.selectedIndex].text : ""),
        "Формат: " + (data.get("format") || ""),
        "Комментарий: " + (data.get("message") || "—")
      ];

      var mailtoUrl = "mailto:info@example.org?subject=" +
        encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));

      status.innerHTML = "";
      var title = document.createElement("h3");
      title.textContent = "Заявка готова!";
      var text = document.createElement("p");
      text.textContent = "Нажмите кнопку ниже — откроется ваш почтовый клиент с уже заполненным письмом. Останется только отправить его.";
      var link = document.createElement("a");
      link.className = "btn";
      link.href = mailtoUrl;
      link.textContent = "Отправить заявку на почту";

      status.appendChild(title);
      status.appendChild(text);
      status.appendChild(link);
      status.hidden = false;
      status.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }
})();
