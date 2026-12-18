import {
  Badge,
  Box,
  Button,
  Card,
  Checkbox,
  Dialog,
  Flex,
  Grid,
  Heading,
  Spinner,
  Stack,
  Text,
} from '@sanity/ui'
import {useCallback, useEffect, useState} from 'react'
import {type Tool, useClient} from 'sanity'

const TrashIcon = () => (
  <svg width="1em" height="1em" viewBox="0 0 25 25" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M5 7h15M10 11v6M15 11v6M7 7l1 12a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1l1-12M9 7V5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v2" />
  </svg>
)

const ImagesIcon = () => (
  <svg width="1em" height="1em" viewBox="0 0 25 25" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="4" y="5" width="17" height="15" rx="2" />
    <circle cx="9.5" cy="10" r="1.5" />
    <path d="M21 16l-5-5-4 4-2-2-6 6" />
  </svg>
)

const RefreshIcon = () => (
  <svg width="1em" height="1em" viewBox="0 0 25 25" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M20 12a8 8 0 1 1-2.34-5.66L20 8.5M20 4v4.5h-4.5" />
  </svg>
)

interface MediaDoc {
  _id: string
  title?: string
  mediaType?: 'photo' | 'video'
  category?: string
  imageUrl?: string
  videoUrl?: string
  imageAssetId?: string
  videoAssetId?: string
}

const CATEGORY_LABELS: Record<string, string> = {
  results: '真實效果與好評',
  treatment: '紮肚實拍',
  team: '團隊與尊享禮遇',
  guide: '療程須知與價目',
}

function MediaManagerComponent() {
  const client = useClient({apiVersion: '2026-12-18'})
  const [items, setItems] = useState<MediaDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'photo' | 'video'>('all')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [confirmMode, setConfirmMode] = useState<null | 'selected' | 'all' | MediaDoc>(null)
  const [deleting, setDeleting] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const fetchMedia = useCallback(async () => {
    setLoading(true)
    try {
      const docs = await client.fetch<MediaDoc[]>(
        `*[_type == "mediaItem"] | order(order asc, _createdAt desc){
          _id,
          title,
          mediaType,
          category,
          "imageUrl": image.asset->url,
          "videoUrl": video.asset->url,
          "imageAssetId": image.asset->_id,
          "videoAssetId": video.asset->_id
        }`,
      )
      setItems(docs)
      setSelectedIds(new Set())
    } finally {
      setLoading(false)
    }
  }, [client])

  useEffect(() => {
    void fetchMedia()
  }, [fetchMedia])

  const visibleItems = items.filter((item) =>
    filter === 'all' ? true : item.mediaType === filter,
  )

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleSelectAllVisible = () => {
    const allSelected =
      visibleItems.length > 0 && visibleItems.every((item) => selectedIds.has(item._id))
    if (allSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        visibleItems.forEach((item) => next.delete(item._id))
        return next
      })
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        visibleItems.forEach((item) => next.add(item._id))
        return next
      })
    }
  }

  const deleteMediaDocs = async (docsToDelete: MediaDoc[]) => {
    if (!docsToDelete.length) return
    setDeleting(true)
    setStatusMessage(null)
    try {
      const assetIds = new Set<string>()
      const baseIds = new Set<string>()

      for (const doc of docsToDelete) {
        const baseId = doc._id.replace(/^drafts\./, '')
        baseIds.add(baseId)
        if (doc.imageAssetId) assetIds.add(doc.imageAssetId)
        if (doc.videoAssetId) assetIds.add(doc.videoAssetId)
      }

      const idList = Array.from(baseIds)
      for (let i = 0; i < idList.length; i += 50) {
        const batch = idList.slice(i, i + 50)
        const tx = client.transaction()
        for (const id of batch) {
          tx.delete(id).delete(`drafts.${id}`)
        }
        await tx.commit()
      }

      for (const assetId of assetIds) {
        try {
          await client.delete(assetId)
        } catch {
          // Ignore assets still referenced by other documents
        }
      }

      setStatusMessage(`已成功刪除 ${docsToDelete.length} 項媒體。`)
      await fetchMedia()
    } catch (err) {
      setStatusMessage(
        `刪除失敗：${err instanceof Error ? err.message : '請稍後再試'}`,
      )
    } finally {
      setDeleting(false)
      setConfirmMode(null)
    }
  }

  const handleConfirm = async () => {
    if (!confirmMode) return
    if (confirmMode === 'all') {
      await deleteMediaDocs(items)
    } else if (confirmMode === 'selected') {
      const selected = items.filter((item) => selectedIds.has(item._id))
      await deleteMediaDocs(selected)
    } else {
      await deleteMediaDocs([confirmMode])
    }
  }

  const allVisibleSelected =
    visibleItems.length > 0 && visibleItems.every((item) => selectedIds.has(item._id))

  const photoCount = items.filter((i) => i.mediaType === 'photo').length
  const videoCount = items.filter((i) => i.mediaType === 'video').length

  return (
    <Box padding={4} style={{maxWidth: 1200, margin: '0 auto'}}>
      <Stack space={4}>
        <Flex align="center" justify="space-between" wrap="wrap" gap={3}>
          <Stack space={2}>
            <Heading size={3}>媒體管理 (Photos &amp; Videos)</Heading>
            <Text size={1} muted>
              共 {items.length} 項媒體（{photoCount} 張相片、{videoCount} 段影片）— 刪除後網站即時更新
            </Text>
          </Stack>

          <Flex gap={2} wrap="wrap">
            <Button
              icon={RefreshIcon}
              mode="ghost"
              text="重新整理"
              disabled={loading || deleting}
              onClick={() => void fetchMedia()}
            />
            <Button
              icon={TrashIcon}
              tone="critical"
              mode="ghost"
              text={`刪除已選 (${selectedIds.size})`}
              disabled={selectedIds.size === 0 || deleting}
              onClick={() => setConfirmMode('selected')}
            />
            <Button
              icon={TrashIcon}
              tone="critical"
              text={`刪除全部媒體 (${items.length})`}
              disabled={items.length === 0 || deleting}
              onClick={() => setConfirmMode('all')}
            />
          </Flex>
        </Flex>

        {statusMessage && (
          <Card padding={3} radius={2} tone="positive" border>
            <Text size={1}>{statusMessage}</Text>
          </Card>
        )}

        <Flex align="center" justify="space-between" wrap="wrap" gap={3}>
          <Flex gap={2}>
            <Button
              mode={filter === 'all' ? 'default' : 'ghost'}
              text={`全部 (${items.length})`}
              onClick={() => setFilter('all')}
            />
            <Button
              mode={filter === 'photo' ? 'default' : 'ghost'}
              text={`相片 (${photoCount})`}
              onClick={() => setFilter('photo')}
            />
            <Button
              mode={filter === 'video' ? 'default' : 'ghost'}
              text={`影片 (${videoCount})`}
              onClick={() => setFilter('video')}
            />
          </Flex>

          {visibleItems.length > 0 && (
            <Flex align="center" gap={2}>
              <Checkbox
                id="select-all-media"
                checked={allVisibleSelected}
                onChange={toggleSelectAllVisible}
              />
              <label htmlFor="select-all-media" style={{cursor: 'pointer'}}>
                <Text size={1}>全選目前顯示 ({visibleItems.length})</Text>
              </label>
            </Flex>
          )}
        </Flex>

        {loading ? (
          <Flex align="center" justify="center" padding={6}>
            <Spinner muted />
          </Flex>
        ) : visibleItems.length === 0 ? (
          <Card padding={5} radius={2} border tone="transparent">
            <Flex align="center" justify="center">
              <Text muted>目前沒有媒體項目。</Text>
            </Flex>
          </Card>
        ) : (
          <Grid columns={[1, 2, 3, 4]} gap={3}>
            {visibleItems.map((item) => {
              const isChecked = selectedIds.has(item._id)
              return (
                <Card
                  key={item._id}
                  padding={3}
                  radius={2}
                  border
                  tone={isChecked ? 'primary' : 'default'}
                >
                  <Stack space={3}>
                    <Flex align="center" justify="space-between">
                      <Checkbox
                        checked={isChecked}
                        onChange={() => toggleSelect(item._id)}
                        aria-label={`選取 ${item.title || item._id}`}
                      />
                      <Badge tone={item.mediaType === 'video' ? 'caution' : 'primary'}>
                        {item.mediaType === 'video' ? '影片' : '相片'}
                      </Badge>
                    </Flex>

                    <Box
                      style={{
                        aspectRatio: '4 / 3',
                        overflow: 'hidden',
                        borderRadius: 6,
                        background: '#1a1a1a',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {item.mediaType === 'video' && item.videoUrl ? (
                        <video
                          src={item.videoUrl}
                          preload="metadata"
                          controls
                          playsInline
                          style={{width: '100%', height: '100%', objectFit: 'contain'}}
                        />
                      ) : item.imageUrl ? (
                        <img
                          src={`${item.imageUrl}?w=400&auto=format`}
                          alt={item.title || ''}
                          loading="lazy"
                          style={{width: '100%', height: '100%', objectFit: 'cover'}}
                        />
                      ) : (
                        <Text size={1} muted>
                          無預覽
                        </Text>
                      )}
                    </Box>

                    <Stack space={1}>
                      <Text size={1} weight="semibold" textOverflow="ellipsis">
                        {item.title || item._id}
                      </Text>
                      <Text size={0} muted>
                        {CATEGORY_LABELS[item.category || ''] || item.category || ''}
                      </Text>
                    </Stack>

                    <Button
                      icon={TrashIcon}
                      tone="critical"
                      mode="ghost"
                      fontSize={1}
                      padding={2}
                      text="刪除"
                      disabled={deleting}
                      onClick={() => setConfirmMode(item)}
                    />
                  </Stack>
                </Card>
              )
            })}
          </Grid>
        )}
      </Stack>

      {confirmMode && (
        <Dialog
          id="confirm-delete-media"
          header="確認刪除媒體"
          onClose={() => !deleting && setConfirmMode(null)}
          footer={
            <Flex justify="flex-end" gap={2} padding={3}>
              <Button
                mode="ghost"
                text="取消"
                disabled={deleting}
                onClick={() => setConfirmMode(null)}
              />
              <Button
                tone="critical"
                text={deleting ? '刪除中…' : '確認永久刪除'}
                disabled={deleting}
                onClick={() => void handleConfirm()}
              />
            </Flex>
          }
        >
          <Box padding={4}>
            <Text size={2}>
              {confirmMode === 'all'
                ? `確定要永久刪除全部 ${items.length} 項媒體（相片與影片）及檔案嗎？此操作無法復原。`
                : confirmMode === 'selected'
                  ? `確定要永久刪除已選取的 ${selectedIds.size} 項媒體及檔案嗎？此操作無法復原。`
                  : `確定要永久刪除「${confirmMode.title || confirmMode._id}」及檔案嗎？此操作無法復原。`}
            </Text>
          </Box>
        </Dialog>
      )}
    </Box>
  )
}

export const mediaManagerTool = (): Tool => ({
  name: 'media-manager',
  title: '媒體管理',
  icon: ImagesIcon,
  component: MediaManagerComponent,
})
