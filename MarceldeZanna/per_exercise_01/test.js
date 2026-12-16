// legacy

function linearSearch(data, target) {
  for (let i = 0; i < data.length; i++) {
    if (data[i] === target) {
      return i;
    }
  }
  return -1; // Nicht gefunden
}

/**
 * 1. bei grossen Datensätzen kann die Suche sehr langsam werden
 */

// optimized

function createLookup(data) {
  const lookup = new Map();

  for (let i = 0; i < data.length; i++) {
    const value = data[i];

    if (value === value && !lookup.has(value)) {
      lookup.set(value, i);
    }
  }

  return lookup;
}

const lookup = createLookup(data);

console.log(lookup.get(target) ?? -1);

/**
 * 2. behält den Index des ersten Treffers bei
 * 
 * Vergleich
Datengröße	Lineare Suche	Binäre Suche
100	bis zu 100 Vergleiche	bis zu 7 Vergleiche
10.000	bis zu 10.000 Vergleiche	bis zu 14 Vergleiche
1.000.000	bis zu 1.000.000 Vergleiche	bis zu 20 Vergleiche

 */