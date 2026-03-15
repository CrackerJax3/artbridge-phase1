'use client'

import dynamic from 'next/dynamic'
import { FileDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { PortfolioItem, ArtistProfile } from '@/lib/supabase/types'

const PDFDownloadLink = dynamic(
  () => import('@react-pdf/renderer').then(mod => mod.PDFDownloadLink),
  { ssr: false, loading: () => <Button variant="outline" size="sm" className="w-full border-slate-700 text-slate-300" disabled><FileDown className="h-3 w-3 mr-2" />Loading PDF...</Button> }
)

const ProposalPDF = dynamic(
  () => import('@/components/ProposalPDF'),
  { ssr: false }
)

interface Props {
  item: PortfolioItem
  profile: ArtistProfile
}

export default function PortfolioPDFExport({ item, profile }: Props) {
  return (
    <PDFDownloadLink
      document={<ProposalPDF item={item} profile={profile} />}
      fileName={`${item.title.replace(/\s+/g, '_')}_proposal.pdf`}
    >
      {({ loading: pdfLoading }: { loading: boolean }) => (
        <Button variant="outline" size="sm" className="w-full border-slate-700 text-slate-300" disabled={pdfLoading}>
          <FileDown className="h-3 w-3 mr-2" />
          {pdfLoading ? 'Preparing...' : 'Export PDF'}
        </Button>
      )}
    </PDFDownloadLink>
  )
}
