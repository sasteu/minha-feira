from datetime import datetime, timezone
import unittest
from updater import due
from updater import remote, LOCAL_SITE
from unittest.mock import patch
import io

class UpdaterTests(unittest.TestCase):
    def test_demand_and_period(self):
        now=datetime(2026,12,3,14,0,tzinfo=timezone.utc)
        self.assertTrue(due({},now))
        self.assertFalse(due({'checkedAt':'2026-12-03T13:00:00Z'},now))
        self.assertTrue(due({'checkedAt':'2026-12-03T13:00:00Z','requestedAt':'2026-12-03T13:10:00Z'},now))
        self.assertTrue(due({'checkedAt':'2026-12-03T07:00:00Z'},now))

    def test_local_mode_never_sends_cloud_credentials(self):
        def open_request(request,timeout):
            self.assertEqual(request.full_url,LOCAL_SITE+'/api/max-feed')
            self.assertFalse(request.has_header('Oai-sites-authorization'))
            return io.BytesIO(b'{"products":[]}')
        with patch('updater.urllib.request.urlopen',open_request):
            self.assertEqual(remote({'site':LOCAL_SITE,'serviceToken':'must-not-be-sent'}),{'products':[]})
        with self.assertRaises(ValueError):remote({'site':'http://outro.test:5180'})

    def test_import_sends_only_local_token(self):
        def open_request(request,timeout):
            self.assertEqual(request.get_header('Authorization'),'Bearer local-test-token')
            self.assertFalse(request.has_header('Oai-sites-authorization'))
            return io.BytesIO(b'{"accepted":0}')
        report={'schemaVersion':1,'source':'max','storeKey':'max-tito-87','generatedAt':'2026-12-03T14:00:00Z','pages':[]}
        with patch('updater.Path.read_text',return_value='{"token":"local-test-token"}'), patch('updater.urllib.request.urlopen',open_request):
            self.assertEqual(remote({'site':LOCAL_SITE,'serviceToken':'must-not-be-sent'},report),{'accepted':0})

if __name__=='__main__':unittest.main()
