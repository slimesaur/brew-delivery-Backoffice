import logo from 'assets/logo.png'

export function Loading() {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-black/75 text-white">
      <img alt="Brew" src={logo} className="h-15 mb-4 w-auto" />
      <div className="loading__spinner">iniando...</div>
    </div>
  )
}
