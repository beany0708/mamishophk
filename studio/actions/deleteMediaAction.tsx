import {useState} from 'react'
import {type DocumentActionComponent, useClient} from 'sanity'

const TrashIcon = () => (
  <svg width="1em" height="1em" viewBox="0 0 25 25" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M5 7h15M10 11v6M15 11v6M7 7l1 12a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1l1-12M9 7V5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v2" />
  </svg>
)

export const deleteMediaAction: DocumentActionComponent = (props) => {
  const {id, published, draft, onComplete} = props
  const client = useClient({apiVersion: '2026-12-18'})
  const [dialogOpen, setDialogOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const doc = (draft || published) as
    | {
        title?: string
        image?: {asset?: {_ref?: string}}
        video?: {asset?: {_ref?: string}}
      }
    | null

  if (!doc) return null

  const handleConfirmDelete = async () => {
    setIsDeleting(true)
    try {
      const assetRef = doc.image?.asset?._ref || doc.video?.asset?._ref
      const tx = client.transaction().delete(id).delete(`drafts.${id}`)
      await tx.commit()

      if (assetRef) {
        try {
          await client.delete(assetRef)
        } catch {
          // Asset may still be referenced elsewhere; ignore cleanly
        }
      }
    } finally {
      setIsDeleting(false)
      setDialogOpen(false)
      onComplete()
    }
  }

  return {
    label: isDeleting ? '刪除中…' : '刪除媒體',
    icon: TrashIcon,
    tone: 'critical',
    disabled: isDeleting,
    onHandle: () => {
      setDialogOpen(true)
    },
    dialog: dialogOpen
      ? {
          type: 'confirm',
          tone: 'critical',
          message: `確定要永久刪除「${doc.title || '此媒體'}」及其相片/影片檔案嗎？此操作無法復原。`,
          confirmButtonText: isDeleting ? '刪除中…' : '確認刪除',
          cancelButtonText: '取消',
          onCancel: () => {
            setDialogOpen(false)
            onComplete()
          },
          onConfirm: handleConfirmDelete,
        }
      : undefined,
  }
}
