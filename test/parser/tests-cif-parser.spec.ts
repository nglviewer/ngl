
import StringStreamer from '../../src/streamer/string-streamer'
import CifParser from '../../src/parser/cif-parser'


import { join } from 'path'
import * as fs from 'fs'

describe('parser/cif-parser', function () {
  describe('parsing', function () {
    it('basic/mmcif', function () {
      var file = join(__dirname, '/../data/1CRN.cif')
      var str = fs.readFileSync(file, 'utf-8')
      var streamer = new StringStreamer(str)
      var cifParser = new CifParser(streamer, {})
      return cifParser.parse().then(function (structure) {
        expect(structure.atomCount).toBe(327)
        expect(structure.bondCount).toBe(337)
        expect(structure.residueStore.count).toBe(46)
        expect(structure.chainStore.count).toBe(1)
        expect(structure.modelStore.count).toBe(1)

        expect(structure.atomSet.length).toBe(327)
        expect(structure.bondSet.length).toBe(337)
        expect(structure.backboneBondStore.count).toBe(45)
        expect(structure.rungBondStore.count).toBe(0)

        expect(
          structure.boundingBox.max.toArray()).toEqual(
          [ 24.284000396728516, 20.937000274658203, 19.579999923706055 ]
        )
        expect(
          structure.boundingBox.min.toArray()).toEqual(
          [ -3.0969998836517334, -0.515999972820282, -7.421999931335449 ]
        )
        expect(structure.center.toArray()).toEqual(
          [ 10.593500256538391, 10.21050015091896, 6.078999996185303 ]
        )

        expect(structure.boxes).toEqual([
          new Float32Array([
            40.959999084472656, 0, 0,
            0, 18.649999618530273, 0,
            0, 0, 22.520000457763672
          ])
        ])
        expect(structure.frames).toEqual([])
        expect(structure.header).toEqual({
          'depositionDate': '1981-04-30',
          'releaseDate': '1981-07-28',
          'experimentalMethods': [
            'X-RAY DIFFRACTION'
          ],
          'resolution': 1.5
        })
        expect(structure.id).toBe('1CRN')
        expect(structure.title).toBe('WATER STRUCTURE OF A HYDROPHOBIC PROTEIN AT ATOMIC RESOLUTION. PENTAGON RINGS OF WATER MOLECULES IN CRYSTALS OF CRAMBIN')

        expect(structure.atomMap.list.length).toBe(27)
        expect(Object.keys(structure.biomolDict).length).toBe(3)
        expect(structure.bondHash.countArray.length).toBe(327)
        expect(structure.bondHash.indexArray.length).toBe(337 * 2)
        expect(structure.bondHash.offsetArray.length).toBe(327)
        expect(structure.residueMap.list.length).toBe(16)
        expect(structure.entityList.length).toBe(1)
        expect(structure.spatialHash !== undefined).toBeTruthy()
      })
    })

    it('basic/chemComp', function () {
      var file = join(__dirname, '/../data/PRDCC_000001.cif')
      var str = fs.readFileSync(file, 'utf-8')
      var streamer = new StringStreamer(str)
      var cifParser = new CifParser(streamer, {})
      return cifParser.parse().then(function (structure) {
        expect(structure.atomCount).toBe(352)
        expect(structure.bondCount).toBe(364)
      })
    })

    it('bonds of alternate locations with chem_comp_bond', function () {
      // Ser 3 of 1GCI
      const str = `data_1GCI
loop_
_chem_comp.id
_chem_comp.type
SER 'L-peptide linking'
#
loop_
_chem_comp_bond.comp_id
_chem_comp_bond.atom_id_1
_chem_comp_bond.atom_id_2
_chem_comp_bond.value_order
SER N  CA sing
SER CA C  sing
SER CA CB sing
SER C  O  doub
SER CB OG sing
#
loop_
_atom_site.group_PDB
_atom_site.id
_atom_site.type_symbol
_atom_site.label_atom_id
_atom_site.label_alt_id
_atom_site.label_comp_id
_atom_site.label_asym_id
_atom_site.label_entity_id
_atom_site.label_seq_id
_atom_site.Cartn_x
_atom_site.Cartn_y
_atom_site.Cartn_z
ATOM 1 N N . SER A 1 3 -0.635 -29.766 -26.945
ATOM 2 C CA . SER A 1 3 -0.540 -31.186 -26.598
ATOM 3 C C . SER A 1 3 -0.588 -31.332 -25.077
ATOM 4 O O . SER A 1 3 -0.357 -30.392 -24.330
ATOM 5 C CB A SER A 1 3 0.433 -31.954 -27.315
ATOM 6 C CB B SER A 1 3 0.920 -31.621 -27.035
ATOM 7 O OG A SER A 1 3 1.605 -31.287 -26.810
ATOM 8 O OG B SER A 1 3 1.446 -31.195 -28.281
#
`
      const cifParser = new CifParser(new StringStreamer(str), {})
      return cifParser.parse().then(function (structure) {
        const bonds: string[] = []
        structure.eachBond(function (bp) {
          const [ a1, a2 ] = [ bp.atom1, bp.atom2 ]
          bonds.push(`${a1.atomname}${a1.altloc}-${a2.atomname}${a2.altloc}:${bp.bondOrder}`)
        })
        expect(bonds.sort()).toEqual([
          'C-O:2', 'CA-C:1', 'CA-CBA:1', 'CA-CBB:1', 'CBA-OGA:1', 'CBB-OGB:1', 'N-CA:1'
        ])
      })
    })
  })
})
