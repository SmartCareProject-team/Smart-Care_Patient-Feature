import { useEffect, useState } from 'react';
import { Download, Pill } from 'lucide-react';
import { downloadPrescriptionPdf, getPrescriptions } from '../../api/recordApi';
import { getErrorMessage } from '../../api/authApi';
import DoctorAvatar from '../../components/ui/DoctorAvatar';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { Alert, EmptyState, PageHeader, PageSkeleton } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { formatDate } from '../../utils/format';
import { doctorLabel } from '../../utils/medical';

export default function PrescriptionsPage() {
  const toast = useToast();
  const [prescriptions, setPrescriptions] = useState(null);
  const [error, setError] = useState('');
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    getPrescriptions().then(setPrescriptions).catch((err) => setError(getErrorMessage(err)));
  }, []);

  const handleDownload = async (id) => {
    setDownloadingId(id);
    try {
      await downloadPrescriptionPdf(id);
      toast.success('Prescription downloaded');
    } catch (err) {
      toast.error(err.response?.status === 404 ? 'This prescription can’t be found.' : 'The download failed. Try again.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <>
      <PageHeader title="Prescriptions" subtitle="Download any prescription as a PDF to take to the pharmacy." />

      {error && <Alert>{error}</Alert>}
      {!prescriptions && !error && <PageSkeleton />}

      {prescriptions?.length === 0 && (
        <EmptyState
          icon={Pill}
          title="No prescriptions"
          text="When a doctor writes a prescription after a consultation, it appears here."
        />
      )}

      <div className="space-y-6">
        {prescriptions?.map((p) => (
          <Card key={p.id} as="article" className="overflow-hidden">
            <header className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-6">
              <div className="flex items-center gap-4">
                <DoctorAvatar name={p.doctorName} />
                <div>
                  <h2 className="font-serif text-xl font-semibold text-ink">Prescription from {formatDate(p.issuedAt)}</h2>
                  <p className="text-sm text-ink-soft">{doctorLabel(p.doctorName)}</p>
                </div>
              </div>
              <Button variant="outline" icon={Download} loading={downloadingId === p.id} onClick={() => handleDownload(p.id)}>
                Download PDF
              </Button>
            </header>

            <table className="w-full border-t border-line text-left text-sm">
              <thead className="hidden sm:table-header-group">
                <tr className="bg-mist/60 text-[13px] text-ink-faint">
                  <th className="py-2.5 pr-3 pl-6 font-medium">Medication</th>
                  <th className="px-3 py-2.5 font-medium">Dose</th>
                  <th className="px-3 py-2.5 font-medium">Frequency</th>
                  <th className="py-2.5 pr-6 pl-3 font-medium">Duration</th>
                </tr>
              </thead>
              <tbody>
                {p.items.map((item, i) => (
                  <tr key={i} className="block border-t border-line px-5 py-3 first:border-t-0 sm:table-row sm:px-0 sm:py-0 sm:first:border-t">
                    <td className="block font-semibold text-ink sm:table-cell sm:py-3.5 sm:pr-3 sm:pl-6">{item.medication}</td>
                    <td className="inline text-ink-soft sm:table-cell sm:px-3 sm:py-3.5 sm:text-ink">{item.dosage || '—'}</td>
                    <td className="inline text-ink-soft before:content-[',_'] sm:table-cell sm:px-3 sm:py-3.5 sm:text-ink sm:before:content-none">
                      {item.frequency || '—'}
                    </td>
                    <td className="block text-ink-faint sm:table-cell sm:py-3.5 sm:pr-6 sm:pl-3 sm:text-ink">
                      <span className="sm:hidden">For </span>
                      {item.duration || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        ))}
      </div>
    </>
  );
}
