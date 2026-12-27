#include <chrono>
#include <iostream>
#include <string>
#include <vector>
#include "cli.hpp"
#include "digits_store.hpp"
#include "pi_search.hpp"
#include "util.hpp"

namespace {

bool search(const DigitsStore& store, const std::string& digits, std::size_t limit, const std::string& name) {
    auto in = store.open();
    const Result hit = find_in_stream(in, digits, limit);
    std::cout << "\n" << name << " " << digits << "\n";
    if (hit.found) {
        std::cout << "  Position " << util::nice_int(hit.pos) << " nach dem Komma\n"
                  << "  ..." << hit.before << " [" << hit.mid << "] " << hit.after << "...\n";
    } else {
        std::cout << "  nicht in den ersten " << util::nice_int(limit) << " Stellen\n";
    }
    std::cout << "  Chance bei " << util::nice_int(limit) << " Stellen: " << util::percent(chance(digits.size(), limit)) << "\n";
    return hit.found;
}

void prepare(const DigitsStore& store, std::size_t digits) {
    if (store.size() >= digits) return;
    std::cout << "Berechne " << util::nice_int(digits) << " Dezimalstellen von π, nur beim ersten Mal...\n" << std::flush;
    const auto start = std::chrono::steady_clock::now();
    store.ensure(digits);
    const std::chrono::duration<double> took = std::chrono::steady_clock::now() - start;
    std::cout << "Fertig nach " << static_cast<int>(took.count() * 10) / 10.0 << " s, gespeichert in " << store.file().string() << "\n";
}

}  // namespace

int main(int argc, char** argv) {
    try {
        Options options = parse_options({argv + 1, argv + argc});
        if (options.help) {
            std::cout << USAGE;
            return 0;
        }
        if (!options.date && options.sequence.empty()) {
            std::cout << "Dein Geburtsdatum (z. B. 26.10.1995): " << std::flush;
            std::string answer;
            std::getline(std::cin, answer);
            options.date = date_or_throw(util::trim(answer));
        }

        const DigitsStore store(options.file.empty() ? DigitsStore::default_file() : std::filesystem::path(options.file));
        prepare(store, options.digits);

        if (!options.date) return search(store, options.sequence, options.digits, "Folge") ? 0 : 1;
        const bool with_century = search(store, long_form(*options.date), options.digits, "Datum");
        const bool without_century = search(store, short_form(*options.date), options.digits, "Kurzform");
        return with_century || without_century ? 0 : 1;
    } catch (const UsageError& error) {
        std::cerr << error.what() << "\nHilfe: pi_finder --hilfe\n";
        return 2;
    } catch (const std::exception& error) {
        std::cerr << "Fehler: " << error.what() << "\n";
        return 2;
    }
}
