import test from 'node:test';
import assert from 'node:assert/strict';
import {compareNeighborhoodPostalScope} from '../src/lib/him-neighborhood-postal-comparison.mjs';
const cases=[
  [
    {
      "family": "neighborhood",
      "state": "FL",
      "parent": "/city",
      "zips": [
        "33001",
        "33002"
      ]
    },
    {
      "family": "city",
      "state": "FL",
      "path": "/city",
      "zips": [
        "33001",
        "33003",
        "33004"
      ]
    },
    {
      "areaCount": 2,
      "cityCount": 3,
      "shared": 1,
      "additionalCity": 2,
      "additionalArea": 1,
      "identical": false
    }
  ],
  [
    {
      "family": "neighborhood",
      "state": "FL",
      "parent": "/city",
      "zips": [
        "33001"
      ]
    },
    {
      "family": "city",
      "state": "FL",
      "path": "/city",
      "zips": [
        "33001",
        "33003",
        "33004"
      ]
    },
    {
      "areaCount": 1,
      "cityCount": 3,
      "shared": 1,
      "additionalCity": 2,
      "additionalArea": 0,
      "identical": false
    }
  ],
  [
    {
      "family": "neighborhood",
      "state": "FL",
      "parent": "/city",
      "zips": [
        "33001",
        "33003",
        "33004"
      ]
    },
    {
      "family": "city",
      "state": "FL",
      "path": "/city",
      "zips": [
        "33001",
        "33003",
        "33004"
      ]
    },
    {
      "areaCount": 3,
      "cityCount": 3,
      "shared": 3,
      "additionalCity": 0,
      "additionalArea": 0,
      "identical": true
    }
  ],
  [
    {
      "family": "neighborhood",
      "state": "FL",
      "parent": "/city",
      "zips": [
        "33001",
        "33002"
      ]
    },
    {
      "family": "city",
      "state": "GA",
      "path": "/city",
      "zips": [
        "33001",
        "33003",
        "33004"
      ]
    },
    null
  ],
  [
    {
      "family": "neighborhood",
      "state": "FL",
      "parent": "/city",
      "zips": [
        "33001",
        "33002"
      ]
    },
    {
      "family": "city",
      "state": "FL",
      "path": "/wrong",
      "zips": [
        "33001",
        "33003",
        "33004"
      ]
    },
    null
  ],
  [
    {
      "family": "neighborhood",
      "state": "FL",
      "parent": "/city",
      "zips": [
        "33001",
        "33002"
      ]
    },
    {
      "family": "city",
      "state": "FL",
      "path": "/city",
      "zips": [
        "33009"
      ]
    },
    null
  ],
  [
    {
      "family": "neighborhood",
      "state": "FL",
      "parent": "/city",
      "zips": [
        "33001",
        "33002"
      ]
    },
    null,
    null
  ],
  [
    {
      "family": "neighborhood",
      "state": "FL",
      "parent": "/city",
      "zips": [
        "33001",
        "33001"
      ]
    },
    {
      "family": "city",
      "state": "FL",
      "path": "/city",
      "zips": [
        "33001",
        "33003",
        "33004"
      ]
    },
    {
      "areaCount": 1,
      "cityCount": 3,
      "shared": 1,
      "additionalCity": 2,
      "additionalArea": 0,
      "identical": false
    }
  ]
];
for(const [i,[scope,parent,expected]] of cases.entries())test('postal scope fixture '+(i+1),()=>assert.deepEqual(compareNeighborhoodPostalScope(scope,parent),expected));
