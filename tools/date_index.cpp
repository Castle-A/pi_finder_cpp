#include <cstdint>
#include <fstream>
#include <iostream>
#include <string>
#include <unordered_map>
#include <vector>
#include "../src/dates.hpp"

/**
 * Sucht alle Geburtsdaten auf einmal in einer Datei mit Dezimalstellen und schreibt eine kleine Tabelle für die Webseite.
 *   date_index PI.TXT lang.bin 8     jeder Tag von 1900 bis 2030 als TTMMJJJJ
 *   date_index PI.TXT alt.bin 8 1600 1899     dasselbe für andere Jahre
 *   date_index PI.TXT kurz.bin 6     jeder Tag eines Jahrhunderts als TTMMJJ
 * Ein Eintrag: drei Zahlen zu 32 Bit (Position ab 1 oder 0, neun Ziffern davor, neun Ziffern danach), in der Reihenfolge des Kalenders.
 */
int main(int argc, char** argv) {
    if (argc != 4 && argc != 6) {
        std::cerr << "date_index PI.TXT AUSGABE.bin 6|8 [ERSTES_JAHR LETZTES_JAHR]\n";
        return 2;
    }
    const std::size_t length = std::stoul(argv[3]);
    const std::uint32_t modulus = length == 8 ? 100'000'000 : 1'000'000;
    // 2000 bis 2099: So ist auch der 29.02.00 dabei
    const int first = argc == 6 ? std::stoi(argv[4]) : length == 8 ? 1900 : 2000;
    const int last = argc == 6 ? std::stoi(argv[5]) : length == 8 ? 2030 : 2099;

    std::unordered_map<std::uint32_t, std::uint32_t> slot_of;
    std::vector<bool> wanted(modulus);
    std::uint32_t slots = 0;
    for (int year = first; year <= last; ++year)
        for (int month = 1; month <= 12; ++month)
            for (int day = 1; day <= days_in(month, year); ++day) {
                const Date date{day, month, year};
                const auto key = static_cast<std::uint32_t>(std::stoul(length == 8 ? long_form(date) : short_form(date)));
                wanted[key] = true;
                slot_of[key] = slots++;
            }

    struct Entry { std::uint32_t pos = 0, before = 0, after = 0; };
    std::vector<Entry> entries(slots);

    // Fenster aus `length + 9` Ziffern: neun Ziffern nach dem Datum sind beim Fund schon gelesen
    std::ifstream in(argv[1], std::ios::binary);
    std::vector<char> block(1 << 22);
    std::uint64_t window = 0, before = 0, read = 0;
    std::uint32_t found = 0;
    const std::uint64_t nine = 1'000'000'000, whole = modulus * nine;
    while (found < slots && in.read(block.data(), static_cast<std::streamsize>(block.size())).gcount() > 0) {
        const auto count = static_cast<std::size_t>(in.gcount());
        for (std::size_t i = 0; i < count; ++i) {
            before = (before * 10 + window / (whole / 10)) % nine;
            window = window % (whole / 10) * 10 + static_cast<std::uint64_t>(block[i] - '0');
            if (++read < length + 9) continue;
            const auto key = static_cast<std::uint32_t>(window / nine);
            if (!wanted[key]) continue;
            wanted[key] = false;
            entries[slot_of[key]] = {static_cast<std::uint32_t>(read - length - 8), static_cast<std::uint32_t>(before), static_cast<std::uint32_t>(window % nine)};
            ++found;
        }
    }
    std::ofstream(argv[2], std::ios::binary).write(reinterpret_cast<const char*>(entries.data()), static_cast<std::streamsize>(entries.size() * sizeof(Entry)));
    std::cout << found << " von " << slots << " Daten gefunden, " << read << " Stellen gelesen\n";
}
