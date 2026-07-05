import Head from 'next/head'
import '../styles/globals.css'

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>PartScope — is that PC part price fair, or a scam?</title>
        <meta
          name="description"
          content="PartScope checks every PC part price against a rolling market median and flags it STEAL, FAIR, OVERPRICED or SCAM RISK — plus estimated FPS for your CPU+GPU combo."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link
          rel="icon"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📟</text></svg>"
        />
      </Head>
      <Component {...pageProps} />
    </>
  )
}
