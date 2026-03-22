export const employeeOrders = [
  {
    id: "ORD-2026-001",
    title: "BMW X5 - dokumentacja po przyjeciu",
    client: "Auto Premium",
    status: "assigned",
    priority: "high",
    dueDate: "2026-03-24",
    assignedTo: "employee",
    location: "Warszawa",
    notes:
      "Sprawdz stan nadwozia i przygotuj komplet zdjec pod kalkulacje.",
    specification: [
      {
        id: "front",
        label: "Przod pojazdu",
        description: "Pelne ujecie zderzaka, maski i reflektorow.",
        required: true,
      },
      {
        id: "rear",
        label: "Tyl pojazdu",
        description: "Widok klapy, zderzaka i lamp.",
        required: true,
      },
      {
        id: "left-side",
        label: "Lewy bok",
        description: "Caly bok auta od nadkola do nadkola.",
        required: true,
      },
      {
        id: "vin",
        label: "Tabliczka VIN",
        description: "Zdjecie numeru VIN w czytelnym zblizeniu.",
        required: true,
      },
      {
        id: "interior",
        label: "Wnetrze przod",
        description: "Deska rozdzielcza i fotele przednie.",
        required: false,
      },
    ],
  },
  {
    id: "ORD-2026-014",
    title: "Audi A4 - weryfikacja zgloszenia",
    client: "Fleet Service",
    status: "available",
    priority: "medium",
    dueDate: "2026-03-25",
    assignedTo: null,
    location: "Piaseczno",
    notes:
      "Wykonaj zdjecia zgodnie ze specyfikacja i oznacz uszkodzone elementy.",
    specification: [
      {
        id: "front-right",
        label: "Przod prawy skos",
        description: "Ujecie z widocznym blotnikiem i reflektorem.",
        required: true,
      },
      {
        id: "front-left",
        label: "Przod lewy skos",
        description: "Drugie ujecie diagonalne dla porownania.",
        required: true,
      },
      {
        id: "odometer",
        label: "Licznik przebiegu",
        description: "Czytelne zdjecie przebiegu na zestawie wskaznikow.",
        required: true,
      },
    ],
  },
];
