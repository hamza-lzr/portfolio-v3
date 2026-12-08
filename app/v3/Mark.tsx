/** A printer's registration mark: a grey pass and a red pass, slightly off register until hovered. */
export function RegistrationMark() {
  const mark = (
    <>
      <circle cx="9" cy="9" r="5" />
      <path d="M9 1.5v15M1.5 9h15" />
    </>
  );
  return (
    <svg className="v3-mark" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
      <g className="v3-mark-grey">{mark}</g>
      <g className="v3-mark-red">{mark}</g>
    </svg>
  );
}
