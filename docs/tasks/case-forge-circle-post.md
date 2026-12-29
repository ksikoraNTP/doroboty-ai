# AI Prototype Arena — post do wklejenia

## Tytuł

DoRoboty.ai — Kolejka pierwszego kontaktu

## Treść posta

**Problem**

Rekruter nie wie, które zgłoszenia czekają bez kontaktu i kto nadal szuka pracy. Kandydat w ciszy odchodzi do innego procesu, a odmowa pojawia się dopiero po zaproszeniu. W 2 400 czerwcowych zaproszeniach odmowy rosły wraz z czasem do pierwszego kontaktu: 4,20% przy 0–3 dniach, 17,99% przy 8–14 dniach, 19,51% przy 15–21 dniach i 22,91% przy 22+ dniach.

**Rozwiązanie**

Nowy ekran **Kolejka pierwszego kontaktu** w panelu pracodawcy. Dla jednej roli (AI Product Manager w BrightLabs) pokazuje status szukania pracy z profilu, liczbę dni bez kontaktu, odległość od 14-dniowego progu i jedną akcję „Zaproś teraz”. Osoby po terminie są w osobnej sekcji na górze, a pozostałe sortują się od najbliższych progu. Nie zmienia treści aplikacji ani Match Score.

**Zadanie, które da się wykonać**

1. Wejdź jako Karolina Wiśniewska (BrightLabs) i otwórz **Kolejkę**.
2. Zobacz 45 osób z deklaracją szukania pracy: 9 po terminie i 36 przed progiem.
3. Wybierz Annę Kowalską — 27 dni bez kontaktu, 13 dni po progu.
4. Kliknij **Zaproś teraz**, sprawdź podsumowanie i potwierdź **Wyślij zaproszenie**.

**Wynik, po którym poznasz, że prototyp działa**

Anna trafia do sekcji **Zaproszone w tym scenariuszu**, licznik „Po terminie” spada z 9 do 8, a stan utrzymuje się po odświeżeniu. Fokus przechodzi na nagłówek sekcji, więc wynik jest widoczny także z klawiatury. Z kolejki można wrócić do pełnej listy kandydatów i dalej otworzyć istniejący proces aplikacji.

W planowanym teście chcę zobaczyć, czy spada odsetek zgłoszeń osiągających 14 dni bez kontaktu, czy skraca się 75. percentyl czasu do pierwszego kontaktu i czy spada udział zaproszeń wysyłanych po 14 dniach. To hipoteza do sprawdzenia, nie wynik tego prototypu.

**Co działa naprawdę**

- logowanie i wybór persony, nawigacja pracodawcy, wejście w kolejkę;
- filtr statusu z profilu, sortowanie, progi i liczniki;
- zapis zaproszenia w lokalnym stanie scenariusza, trwałość po odświeżeniu, import/eksport danych;
- powrót do istniejącej listy kandydatów i procesu aplikacji.

**Co jest symulacją**

- 50 aplikacji, nazwiska, statusy i dni bez kontaktu to przygotowany plik, nie dane z bazy;
- zaproszenie nie jest wysyłane — zapisuje się tylko w tej przeglądarce;
- brak backendu i prawdziwego modelu AI; nie oceniam trafności modelu;
- metryki 4,20%–22,91% pochodzą z discovery i są historyczne, nie są liczone na żywo.

Nie użyto przygotowanych odpowiedzi AI. To test interfejsu i decyzji rekrutera, nie test modelu.

**Screenshoty**

- kolejka z podsumowaniem i sekcją „Po terminie”;
- potwierdzenie zaproszenia z danymi Anny;
- wynik po zaproszeniu;
- widok mobilny 390 px.

Link do prototypu jest lokalny: `http://127.0.0.1:3001/#/app/kolejka` po `npm install` i `npm run dev`. Nie publikuję publicznego adresu.
