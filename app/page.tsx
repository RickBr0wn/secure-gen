import PasswordGenerator from '~/components/password-generator/generator'

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-[1140px] px-4 py-5 sm:px-8 sm:py-8">
      <h1 className="sr-only">SecureGen password generator</h1>
      <PasswordGenerator />
    </div>
  )
}
