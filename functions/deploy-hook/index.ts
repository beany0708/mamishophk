import {documentEventHandler} from '@sanity/functions'

interface PagePublishEvent {
  _id: string
  title?: string
  slug?: string
}

export const handler = documentEventHandler<PagePublishEvent>(async ({context, event}) => {
  const {data} = event
  const deployHookUrl = process.env.DEPLOY_HOOK_URL

  if (!deployHookUrl) {
    console.log(
      `DEPLOY_HOOK_URL is not set — skipping rebuild trigger for page "${data.title ?? data._id}" (/${data.slug ?? ''})`,
    )
    return
  }

  if (context.local) {
    console.log(
      `[local] Skipping external POST to DEPLOY_HOOK_URL for page "${data.title ?? data._id}" (/${data.slug ?? ''})`,
    )
    return
  }

  const response = await fetch(deployHookUrl, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      source: 'sanity',
      documentId: data._id,
      slug: data.slug,
      title: data.title,
    }),
  })

  if (!response.ok) {
    throw new Error(`Deploy hook failed with HTTP ${response.status}: ${await response.text()}`)
  }

  console.log(`Triggered site rebuild for page "${data.title ?? data._id}" (/${data.slug ?? ''})`)
})
