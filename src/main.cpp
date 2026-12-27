#include <iostream>
#include <stdexcept>
#include <string>
#include "pi_search.hpp"
#include "util.hpp"

static std::string format_context(const std::string& before, const std::string& mid, const std::string& after){
    std::string before4 = (before.size() > 4) ? before.substr(before.size() - 4) : before;
    std::string after4  = (after.size()  > 4) ? after.substr(0, 4)                : after;
    return "..." + before4 + " [" + mid + "] " + after4 + "...";
}

static void print_intro(){
    std::cout << "\n👋 Hallo!\n";
    std::cout << "π (Pi) hat unendliche, nicht periodische Dezimalstellen (irrational).\n";
    std::cout << "Viele vermuten, dass jede endliche Ziffernfolge in π vorkommt (Normalität),\n";
    std::cout << "aber das ist nicht bewiesen. Wir suchen in einem großen Präfix von π.\n\n";
}

int main(){
    print_intro();

    std::cout << "Wähle:\n  1) Ziffernfolge suchen\n  2) Geburtsdatum suchen (Format: 26101995)\nDeine Wahl (1/2): ";
    std::string choice; std::getline(std::cin, choice); choice = util::trim(choice);

    std::string query;
    bool isBirthday = (choice == "2");
    if (isBirthday){
        std::cout << "Gib dein Geburtsdatum ein (z.B. 26/10/1995 oder 26101995): ";
        std::string raw; std::getline(std::cin, raw);
        query = util::only_digits(raw);   // akzeptiert auch 26/10/1995
        if (query.size() < 4){
            std::cerr << "Format zu kurz. Gebe eine Ziffernfolge ein: ";
            std::getline(std::cin, query);
            query = util::only_digits(query);
            if (query.empty()){
                std::cerr << "Keine Ziffern. Abbruch.\n";
                return 1;
            }
        } else {
            std::cout << "→ Interpretiert als: " << query << "\n";
        }
    } else {
        std::cout << "Ziffernfolge eingeben (z.B. 314159): ";
        std::getline(std::cin, query);
        query = util::only_digits(query);
        if (query.empty()){
            std::cerr << "Keine Ziffern. Abbruch.\n";
            return 1;
        }
    }

    const size_t defaultN = 100000;
    const size_t maxN = 10000000;
    std::cout << "Wieviele Dezimalstellen von π berechnen? (Standard: " << util::nice_int(defaultN) << ")\n";
    std::cout << "Je größer N ist, desto länger dauert es.\nN (>=1000) oder Enter: ";
    std::string nraw; std::getline(std::cin, nraw); nraw = util::trim(nraw);
    size_t nd = defaultN;
    if (!nraw.empty()){
        try{
            if (nraw.find('-') != std::string::npos) throw std::invalid_argument("negativ");
            nd = std::stoull(nraw);
            if (nd > maxN){ std::cout << "Auf " << util::nice_int(maxN) << " begrenzt.\n"; nd = maxN; }
            if (nd < 1000){ std::cout << "Auf 1000 angepasst.\n"; nd = 1000; }
        } catch(...){
            std::cout << "Ungültig, Standard wird verwendet.\n";
        }
    }

    std::cout << "\n⏳ Berechne π bis " << util::nice_int(nd) << " Dezimalstellen...\n";
    auto res = find_in_pi(query, nd);

    if (!res.found){
        std::cout << "\n🔎 Die " << (isBirthday ? "Geburtsdatum-Sequenz" : "Ziffernfolge")
                  << " \"" << query << "\" wurde in den ersten "
                  << util::nice_int(nd) << " Dezimalstellen von π nicht gefunden.\n";
        std::cout << "Erhöhe N oder probiere eine andere Folge.\n";
        std::cout << "\nℹ Hinweis: Wir durchsuchen nur ein Präfix von π; Normalität ist unbewiesen.\n";
        return 0;
    }

    std::cout << "\n✅ Die " << (isBirthday ? "Geburtsdatum-Sequenz" : "Ziffernfolge")
              << " \"" << query << "\" erscheint an Position "
              << util::nice_int(res.pos) << " der Dezimalstellen von π (nach dem 3.).\n";

    std::cout << "Kontext:\n" << format_context(res.before, res.mid, res.after) << "\n\n";
    std::cout << "ℹ Hinweis: Dieses Programm sucht in einem Präfix von π; die Behauptung,\n";
    std::cout << "dass alle endlichen Folgen in π vorkommen, ist nicht bewiesen.\n";
    return 0;
}
