import { Feature, FeatureCollection, Polygon } from 'geojson';

interface CensusTractProperties {
  TRACT: string;
  poverty_rate: number;
  median_income: number;
  population: number;
}

export const dcCensusTractsData: FeatureCollection<Polygon, CensusTractProperties> = {
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "TRACT": "000100",
        "poverty_rate": 0.15,
        "median_income": 75000,
        "population": 4500
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[
          [-77.0369, 38.9072],
          [-77.0369, 38.9172],
          [-77.0269, 38.9172],
          [-77.0269, 38.9072],
          [-77.0369, 38.9072]
        ]]
      }
    }
  ]
};