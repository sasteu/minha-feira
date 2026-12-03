import unittest
from reader import validity, candidates, flyer_urls

class ReaderTests(unittest.TestCase):
    def test_dates(self):
        self.assertEqual(validity('Ofertas válidas de 01 à 02/12/2026.'), ('2026-12-01', '2026-12-02'))
        self.assertEqual(validity('de 30/11/2026 até 02/12/2026'), ('2026-11-30', '2026-12-02'))
        self.assertEqual(validity('até dia 02/12'), ('', ''))
        self.assertEqual(validity('de 32 à 33/12/2026'), ('', ''))

    def test_spatial_pairing_preserves_review(self):
        def row(text, box): return {'text':text, 'score':.98, 'box':box}
        rows=[row('Arroz branco 5kg', [[40,100],[160,100],[160,125],[40,125]]),row('R$19,90', [[150,140],[250,140],[250,200],[150,200]])]
        found=candidates(rows,1000,1500)
        self.assertEqual(len(found),1)
        self.assertEqual(found[0]['price'],19.9)
        self.assertIn('Arroz',found[0]['name'])
        self.assertNotIn('confirmed',found[0])

    def test_flyer_origin(self):
        payload={'offers':[{'flyer':[{'item':[{'image':'https://outro.test/x.jpg'},{'image':'//institucional.supermuffato.com.br/webtools/files/ofertas/123/a b.jpg'}]}]}]}
        self.assertEqual(len(flyer_urls(payload)),1)
        self.assertIn('a%20b.jpg',flyer_urls(payload)[0])

if __name__=='__main__': unittest.main()
