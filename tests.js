function runUnitTests() {
  console.assert(validateInput('name', 'Слава') === true, 'validateInput: коректне ім’я має бути валідним');
  console.assert(validateInput('name', '') !== true, 'validateInput: порожній рядок має бути невалідним');
  console.assert(validateInput('name', '    ') !== true, 'validateInput: рядок із пробілів має бути невалідним');
  console.assert(validateInput('name', null) !== true, 'validateInput: null має бути невалідним');
  console.assert(validateInput('name', 42) !== true, 'validateInput: число має бути невалідним');
  console.assert(validateInput('email', 'name@example.com') === true, 'validateInput: коректний e-mail');
  console.assert(validateInput('email', 'name@') !== true, 'validateInput: e-mail без домену');
  console.assert(validateInput('text', 'Короткий') !== true, 'validateInput: відгук коротший за 10 символів');
  console.assert(validateInput('text', '<h1>Test</h1> текст') === true, 'validateInput: HTML у тексті не ламає валідацію');
  console.assert(validateInput('unknown', 'abc') !== true, 'validateInput: невідомий тип поля');

  console.assert(isValidState('loading') === true, 'isValidState: loading');
  console.assert(isValidState('content') === true, 'isValidState: content');
  console.assert(isValidState('empty') === true, 'isValidState: empty');
  console.assert(isValidState('error') === true, 'isValidState: error');
  console.assert(isValidState('') === false, 'isValidState: порожній рядок');
  console.assert(isValidState('Loading') === false, 'isValidState: регістр має значення');
  console.assert(isValidState(undefined) === false, 'isValidState: undefined');

  console.assert(isValidRoute('library') === true, 'isValidRoute: library');
  console.assert(isValidRoute('toString') === false, 'isValidRoute: службова назва з прототипу');
  console.assert(isValidRoute('') === false, 'isValidRoute: порожній маршрут');

  const sample = [
    { title: 'Breathe', artist: 'The Prodigy' },
    { title: 'Phantom', artist: 'esdeekid' }
  ];
  console.assert(filterTracks(sample, 'prodigy').length === 1, 'filterTracks: пошук за виконавцем');
  console.assert(filterTracks(sample, '  PHANTOM ').length === 1, 'filterTracks: регістр і пробіли ігноруються');
  console.assert(filterTracks(sample, '').length === 2, 'filterTracks: порожній запит повертає все');
  console.assert(filterTracks(sample, '   ').length === 2, 'filterTracks: запит із пробілів повертає все');
  console.assert(filterTracks(sample, 'zzz').length === 0, 'filterTracks: нічого не знайдено');
  console.assert(filterTracks(null, 'a').length === 0, 'filterTracks: не масив');
  console.assert(sample.length === 2, 'filterTracks: вхідний масив не змінюється');
}

runUnitTests();
