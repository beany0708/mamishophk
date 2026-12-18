import {Box, Button, Card, Dialog, Flex, Stack, Text} from '@sanity/ui'
import {useState} from 'react'
import {type ObjectInputProps, useClient, useFormValue} from 'sanity'

const TrashIcon = () => (
  <svg width="1em" height="1em" viewBox="0 0 25 25" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M5 7h15M10 11v6M15 11v6M7 7l1 12a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1l1-12M9 7V5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v2" />
  </svg>
)

export function MediaItemDeleteBar(props: ObjectInputProps) {
  const client = useClient({apiVersion: '2026-12-18'})
  const docId = useFormValue(['_id']) as string | undefined
  const title = useFormValue(['title']) as string | undefined
  const imageRef = useFormValue(['image', 'asset', '_ref']) as string | undefined
  const videoRef = useFormValue(['video', 'asset', '_ref']) as string | undefined

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleted, setDeleted] = useState(false)

  const handleDelete = async () => {
    if (!docId) return
    setDeleting(true)
    try {
      const baseId = docId.replace(/^drafts\./, '')
      await client.transaction().delete(baseId).delete(`drafts.${baseId}`).commit()

      const assetRef = imageRef || videoRef
      if (assetRef) {
        try {
          await client.delete(assetRef)
        } catch {
          // Asset may still be referenced elsewhere
        }
      }
      setDeleted(true)
    } finally {
      setDeleting(false)
      setConfirmOpen(false)
    }
  }

  return (
    <Stack space={4}>
      {docId && (
        <Card padding={3} radius={2} border tone={deleted ? 'positive' : 'critical'}>
          <Flex align="center" justify="space-between" gap={3} wrap="wrap">
            <Text size={1} weight="medium">
              {deleted
                ? '此媒體已永久刪除（請在左側列表切換其他項目）。'
                : '快速操作：直接刪除此相片／影片及檔案'}
            </Text>
            {!deleted && (
              <Button
                icon={TrashIcon}
                tone="critical"
                fontSize={1}
                padding={2}
                text={deleting ? '刪除中…' : '刪除此媒體'}
                disabled={deleting}
                onClick={() => setConfirmOpen(true)}
              />
            )}
          </Flex>
        </Card>
      )}

      {props.renderDefault(props)}

      {confirmOpen && (
        <Dialog
          id="structure-confirm-delete-media"
          header="確認刪除媒體"
          onClose={() => !deleting && setConfirmOpen(false)}
          footer={
            <Flex justify="flex-end" gap={2} padding={3}>
              <Button
                mode="ghost"
                text="取消"
                disabled={deleting}
                onClick={() => setConfirmOpen(false)}
              />
              <Button
                tone="critical"
                text={deleting ? '刪除中…' : '確認永久刪除'}
                disabled={deleting}
                onClick={() => void handleDelete()}
              />
            </Flex>
          }
        >
          <Box padding={4}>
            <Text size={2}>
              確定要永久刪除「{title || docId}」及其相片/影片檔案嗎？此操作無法復原。
            </Text>
          </Box>
        </Dialog>
      )}
    </Stack>
  )
}
