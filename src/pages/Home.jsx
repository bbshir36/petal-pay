import React from 'react'
import {
  Header,
  Nav,
  Icon,
  SearchBar,
  useScan,
  money,
} from '../components/Layout'
import { config as c } from '../config/appConfig'
export function Home() {
  const scan = useScan()
  function group(rows, kind) {
    return (
      <div className={'grid ' + kind}>
        {rows.map((item, i) => (
          <button
            key={item.icon}
            disabled={kind !== 'transfer' || i !== 0}
            onClick={scan}
          >
            <Icon src={item.icon} />
            <span>{item.label}</span>
            {kind === 'services' && (
              <small>
                {i === 1 ? money(c.accounts.balance) : item.caption}
              </small>
            )}
          </button>
        ))}
      </div>
    )
  }
  return (
    <>
      <Header />
      <main className="home">
        <div className="searchWrap">
          <SearchBar text={c.home.search} />
        </div>
        {group(c.home.services, 'services')}
        <section>
          <h2>
            Money Transfer <small>See more</small>
          </h2>
          {group(c.home.transfers, 'transfer')}
        </section>
        <section>
          <h2>Most Popular</h2>
          {group(c.home.popular, 'popular')}
        </section>
      </main>
      <Nav />
    </>
  )
}
