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

const GridIcon = () => (
  <svg width="1em" height="1em" viewBox="0 0 25 25" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="4" y="4" width="7" height="7" rx="1" />
    <rect x="14" y="4" width="7" height="7" rx="1" />
    <rect x="4" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
)

const PileIcon = () => (
  <svg width="1em" height="1em" viewBox="0 0 25 25" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="6" y="4" width="13" height="11" rx="1.5" />
    <path d="M4 9v9a2 2 0 0 0 2 2h11" />
    <path d="M8 18h11a1.5 1.5 0 0 0 1.5-1.5V8" />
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

type ConfirmTarget =
  | null
  | {kind: 'all'}
  | {kind: 'selected'}
  | {kind: 'single'; doc: MediaDoc}
  | {kind: 'pile'; category: string; docs: MediaDoc[]}

const CATEGORY_ORDER = ['results', 'treatment', 'team', 'guide']

const CATEGORY_LABELS: Record<string, string> = {
  results: '真實效果與好評',
  treatment: '紮肚實拍',
  team: '團隊與尊享禮遇',
  guide: '療程須知與價目',
}

export function MediaManagerComponent() {
  const client = useClient({apiVersion: '2026-12-18'})
  const [items, setItems] = useState<MediaDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'photo' | 'video'>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'pile'>('grid')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget>(null)
  const [deleting, setDeleting] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [activePileCategory, setActivePileCategory] = useState<string | null>(null)
  const [pileIndex, setPileIndex] = useState(0)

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

  // Build piles grouped by category
  const piles = Array.from(
    visibleItems.reduce((map, doc) => {
      const key = doc.category || 'other'
      const list = map.get(key) ?? []
      list.push(doc)
      map.set(key, list)
      return map
    }, new Map<string, MediaDoc[]>()),
  ).sort(([a], [b]) => {
    const ia = CATEGORY_ORDER.indexOf(a)
    const ib = CATEGORY_ORDER.indexOf(b)
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
  })

  const activePileDocs = activePileCategory
    ? piles.find(([cat]) => cat === activePileCategory)?.[1] ?? []
    : []

  useEffect(() => {
    if (activePileCategory && activePileDocs.length === 0) {
      setActivePileCategory(null)
      setPileIndex(0)
    } else if (pileIndex >= activePileDocs.length && activePileDocs.length > 0) {
      setPileIndex(activePileDocs.length - 1)
    }
  }, [activePileCategory, activePileDocs.length, pileIndex])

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
      setConfirmTarget(null)
    }
  }

  const handleConfirm = async () => {
    if (!confirmTarget) return
    if (confirmTarget.kind === 'all') {
      await deleteMediaDocs(items)
    } else if (confirmTarget.kind === 'selected') {
      const selected = items.filter((item) => selectedIds.has(item._id))
      await deleteMediaDocs(selected)
    } else if (confirmTarget.kind === 'pile') {
      await deleteMediaDocs(confirmTarget.docs)
    } else {
      await deleteMediaDocs([confirmTarget.doc])
    }
  }

  const allVisibleSelected =
    visibleItems.length > 0 && visibleItems.every((item) => selectedIds.has(item._id))

  const photoCount = items.filter((i) => i.mediaType === 'photo').length
  const videoCount = items.filter((i) => i.mediaType === 'video').length

  const currentPileCard = activePileDocs[pileIndex]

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
            {viewMode === 'grid' && (
              <Button
                icon={TrashIcon}
                tone="critical"
                mode="ghost"
                text={`刪除已選 (${selectedIds.size})`}
                disabled={selectedIds.size === 0 || deleting}
                onClick={() => setConfirmTarget({kind: 'selected'})}
              />
            )}
            <Button
              icon={TrashIcon}
              tone="critical"
              text={`刪除全部媒體 (${items.length})`}
              disabled={items.length === 0 || deleting}
              onClick={() => setConfirmTarget({kind: 'all'})}
            />
          </Flex>
        </Flex>

        {statusMessage && (
          <Card padding={3} radius={2} tone="positive" border>
            <Text size={1}>{statusMessage}</Text>
          </Card>
        )}

        <Flex align="center" justify="space-between" wrap="wrap" gap={3}>
          <Flex gap={2} wrap="wrap">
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

          <Flex align="center" gap={3} wrap="wrap">
            {viewMode === 'grid' && visibleItems.length > 0 && (
              <Flex align="center" gap={2}>
                <Checkbox
                  id="select-all-media"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAllVisible}
                />
                <label htmlFor="select-all-media" style={{cursor: 'pointer'}}>
                  <Text size={1}>全選 ({visibleItems.length})</Text>
                </label>
              </Flex>
            )}

            <Flex gap={1}>
              <Button
                icon={GridIcon}
                mode={viewMode === 'grid' ? 'default' : 'ghost'}
                fontSize={1}
                padding={2}
                text="格狀"
                onClick={() => setViewMode('grid')}
              />
              <Button
                icon={PileIcon}
                mode={viewMode === 'pile' ? 'default' : 'ghost'}
                fontSize={1}
                padding={2}
                text="堆疊 (Pile)"
                onClick={() => setViewMode('pile')}
              />
            </Flex>
          </Flex>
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
        ) : viewMode === 'pile' ? (
          /* 堆疊檢視 (Pile View) */
          <Grid columns={[1, 2, 2, 4]} gap={4}>
            {piles.map(([category, docs]) => {
              const stackPreview = docs.slice(0, 3)
              const label = CATEGORY_LABELS[category] || category
              return (
                <Card key={category} padding={4} radius={3} border>
                  <Stack space={4}>
                    <Flex align="center" justify="space-between" gap={2}>
                      <Text size={2} weight="semibold">
                        {label}
                      </Text>
                      <Badge tone="primary">{docs.length} 項</Badge>
                    </Flex>

                    {/* Stacked pile visual */}
                    <Box
                      onClick={() => {
                        setActivePileCategory(category)
                        setPileIndex(0)
                      }}
                      style={{
                        position: 'relative',
                        height: 220,
                        cursor: 'pointer',
                        marginTop: 8,
                        marginBottom: 4,
                      }}
                    >
                      {stackPreview
                        .slice()
                        .reverse()
                        .map((doc, revIdx) => {
                          const layerIdx = stackPreview.length - 1 - revIdx
                          const rotate = layerIdx === 0 ? 0 : layerIdx === 1 ? -5 : 5
                          const offsetY = layerIdx * 6
                          const scale = 1 - layerIdx * 0.04
                          return (
                            <Box
                              key={doc._id}
                              style={{
                                position: 'absolute',
                                inset: 0,
                                transform: `translateY(${offsetY}px) rotate(${rotate}deg) scale(${scale})`,
                                borderRadius: 12,
                                overflow: 'hidden',
                                background: '#1e1e1e',
                                border: '2px solid rgba(255,255,255,0.85)',
                                boxShadow: '0 8px 20px rgba(0,0,0,0.18)',
                                transition: 'transform 0.2s ease',
                              }}
                            >
                              {doc.mediaType === 'video' && doc.videoUrl ? (
                                <video
                                  src={doc.videoUrl}
                                  preload="metadata"
                                  muted
                                  playsInline
                                  style={{width: '100%', height: '100%', objectFit: 'cover'}}
                                />
                              ) : doc.imageUrl ? (
                                <img
                                  src={`${doc.imageUrl}?w=480&auto=format`}
                                  alt={doc.title || ''}
                                  loading="lazy"
                                  style={{width: '100%', height: '100%', objectFit: 'cover'}}
                                />
                              ) : null}
                            </Box>
                          )
                        })}
                    </Box>

                    <Flex gap={2}>
                      <Button
                        mode="ghost"
                        fontSize={1}
                        padding={2}
                        style={{flex: 1}}
                        text="展開堆疊"
                        onClick={() => {
                          setActivePileCategory(category)
                          setPileIndex(0)
                        }}
                      />
                      <Button
                        icon={TrashIcon}
                        tone="critical"
                        mode="ghost"
                        fontSize={1}
                        padding={2}
                        text="刪除此組"
                        disabled={deleting}
                        onClick={() => setConfirmTarget({kind: 'pile', category, docs})}
                      />
                    </Flex>
                  </Stack>
                </Card>
              )
            })}
          </Grid>
        ) : (
          /* 格狀檢視 (5 items per row compact icon grid) */
          <Box
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
              gap: 10,
            }}
          >
            {visibleItems.map((item) => {
              const isChecked = selectedIds.has(item._id)
              return (
                <Card
                  key={item._id}
                  padding={2}
                  radius={2}
                  border
                  tone={isChecked ? 'primary' : 'default'}
                >
                  <Stack space={2}>
                    <Box
                      style={{
                        position: 'relative',
                        aspectRatio: '1 / 1',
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
                          muted
                          playsInline
                          style={{width: '100%', height: '100%', objectFit: 'cover'}}
                        />
                      ) : item.imageUrl ? (
                        <img
                          src={`${item.imageUrl}?w=240&h=240&fit=crop&auto=format`}
                          alt={item.title || ''}
                          loading="lazy"
                          style={{width: '100%', height: '100%', objectFit: 'cover'}}
                        />
                      ) : (
                        <Text size={0} muted>
                          無預覽
                        </Text>
                      )}

                      <Box
                        style={{
                          position: 'absolute',
                          top: 6,
                          left: 6,
                          background: 'rgba(255,255,255,0.9)',
                          borderRadius: 4,
                          padding: 2,
                          display: 'flex',
                        }}
                      >
                        <Checkbox
                          checked={isChecked}
                          onChange={() => toggleSelect(item._id)}
                          aria-label={`選取 ${item.title || item._id}`}
                        />
                      </Box>

                      <Box style={{position: 'absolute', top: 6, right: 6}}>
                        <Badge
                          fontSize={0}
                          tone={item.mediaType === 'video' ? 'caution' : 'primary'}
                        >
                          {item.mediaType === 'video' ? '影片' : '相片'}
                        </Badge>
                      </Box>
                    </Box>

                    <Flex align="center" justify="space-between" gap={1}>
                      <Text
                        size={0}
                        weight="medium"
                        textOverflow="ellipsis"
                        style={{minWidth: 0, flex: 1}}
                        title={item.title || item._id}
                      >
                        {item.title || item._id}
                      </Text>
                      <Button
                        icon={TrashIcon}
                        tone="critical"
                        mode="bleed"
                        padding={1}
                        aria-label={`刪除 ${item.title || item._id}`}
                        title="刪除"
                        disabled={deleting}
                        onClick={() => setConfirmTarget({kind: 'single', doc: item})}
                      />
                    </Flex>
                  </Stack>
                </Card>
              )
            })}
          </Box>
        )}
      </Stack>

      {/* 堆疊展開檢視 Dialog */}
      {activePileCategory && currentPileCard && (
        <Dialog
          id="pile-stack-viewer"
          width={2}
          header={`${CATEGORY_LABELS[activePileCategory] || activePileCategory}（${pileIndex + 1} / ${activePileDocs.length}）`}
          onClose={() => setActivePileCategory(null)}
          footer={
            <Flex align="center" justify="space-between" gap={2} padding={3} wrap="wrap">
              <Flex gap={2}>
                <Button
                  mode="ghost"
                  text="上一張"
                  disabled={activePileDocs.length <= 1}
                  onClick={() =>
                    setPileIndex((i) => (i - 1 + activePileDocs.length) % activePileDocs.length)
                  }
                />
                <Button
                  mode="ghost"
                  text="下一張"
                  disabled={activePileDocs.length <= 1}
                  onClick={() => setPileIndex((i) => (i + 1) % activePileDocs.length)}
                />
              </Flex>
              <Button
                icon={TrashIcon}
                tone="critical"
                text="刪除此張"
                disabled={deleting}
                onClick={() => setConfirmTarget({kind: 'single', doc: currentPileCard})}
              />
            </Flex>
          }
        >
          <Box padding={4}>
            <Stack space={3}>
              <Box
                style={{
                  maxHeight: '60vh',
                  overflow: 'hidden',
                  borderRadius: 10,
                  background: '#1a1a1a',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {currentPileCard.mediaType === 'video' && currentPileCard.videoUrl ? (
                  <video
                    key={currentPileCard._id}
                    src={currentPileCard.videoUrl}
                    controls
                    playsInline
                    style={{maxHeight: '60vh', width: '100%', objectFit: 'contain'}}
                  />
                ) : currentPileCard.imageUrl ? (
                  <img
                    src={`${currentPileCard.imageUrl}?w=1200&auto=format`}
                    alt={currentPileCard.title || ''}
                    style={{maxHeight: '60vh', maxWidth: '100%', objectFit: 'contain'}}
                  />
                ) : null}
              </Box>
              <Flex align="center" justify="space-between">
                <Text size={2} weight="semibold">
                  {currentPileCard.title || currentPileCard._id}
                </Text>
                <Badge tone={currentPileCard.mediaType === 'video' ? 'caution' : 'primary'}>
                  {currentPileCard.mediaType === 'video' ? '影片' : '相片'}
                </Badge>
              </Flex>
            </Stack>
          </Box>
        </Dialog>
      )}

      {/* 刪除確認 Dialog */}
      {confirmTarget && (
        <Dialog
          id="confirm-delete-media"
          header="確認刪除媒體"
          onClose={() => !deleting && setConfirmTarget(null)}
          footer={
            <Flex justify="flex-end" gap={2} padding={3}>
              <Button
                mode="ghost"
                text="取消"
                disabled={deleting}
                onClick={() => setConfirmTarget(null)}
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
              {confirmTarget.kind === 'all'
                ? `確定要永久刪除全部 ${items.length} 項媒體（相片與影片）及檔案嗎？此操作無法復原。`
                : confirmTarget.kind === 'selected'
                  ? `確定要永久刪除已選取的 ${selectedIds.size} 項媒體及檔案嗎？此操作無法復原。`
                  : confirmTarget.kind === 'pile'
                    ? `確定要永久刪除「${CATEGORY_LABELS[confirmTarget.category] || confirmTarget.category}」整組共 ${confirmTarget.docs.length} 項媒體及檔案嗎？此操作無法復原。`
                    : `確定要永久刪除「${confirmTarget.doc.title || confirmTarget.doc._id}」及檔案嗎？此操作無法復原。`}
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
