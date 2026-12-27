import { technologies } from '../data/technologies'

export function TechnologyGrid() {
  return (
    <ul className="technology-grid" aria-label="Technology skills">
      {technologies.map(({ name, icon: Icon, group }) => (
        <li className="technology-grid__item" data-group={group} key={name}>
          <Icon aria-hidden="true" focusable="false" />
          <span>{name}</span>
        </li>
      ))}
    </ul>
  )
}
