/** Sur téléphone, le titre visuel est porté par la barre supérieure ; le h1 reste accessible. */
export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 ${actions ? 'pt-4' : ''} lg:px-8 lg:pt-7`}>
      <div className="min-w-0 max-w-2xl">
        <h1 className="sr-only text-xl font-semibold tracking-tight lg:not-sr-only">{title}</h1>
        {subtitle && <p className="mt-1 hidden text-muted lg:block">{subtitle}</p>}
      </div>
      {actions && <div className="flex w-full gap-2 sm:w-auto max-[359px]:flex-wrap [&>*]:flex-auto sm:[&>*]:flex-none">{actions}</div>}
    </div>
  )
}
