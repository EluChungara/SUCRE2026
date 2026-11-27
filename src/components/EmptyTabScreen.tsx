interface EmptyTabScreenProps {
  title: string
}

export function EmptyTabScreen({ title }: EmptyTabScreenProps) {
  return (
    <section className="flex h-full w-full flex-col bg-blanco-cal px-4 pt-6 pb-4">
      <h1 className="font-display text-[1.375rem] leading-7 font-bold text-azul-colonial">
        {title}
      </h1>
    </section>
  )
}
