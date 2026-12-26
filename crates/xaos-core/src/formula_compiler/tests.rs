// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// This program is free software; you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation; either version 2 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with this program; if not, see <https://www.gnu.org/licenses/>.

use super::ir::{Input, Op, ValueType};
use super::parser::parse;
use super::*;

/// `z`, `c`, `p` and `n` for each column of the reference table.
const POINTS: [([f64; 6], u32); 4] = [
    ([0.3, 0.5, -0.7, 0.2, 0.1, -0.4], 1),
    ([-1.2, 0.4, 0.25, -0.6, 0.8, 0.3], 2),
    ([0.9, -1.1, -1.5, 0.05, -0.2, -0.9], 3),
    ([-0.6, -0.8, 0.4, 0.7, 1.3, 0.6], 4),
];

fn one(re: f64, im: f64) -> Lanes<1> {
    Lanes::splat(Complex::new(re, im))
}

fn compile(text: &str) -> UserFormula {
    UserFormula::compile(text, "").unwrap_or_else(|e| panic!("{text}: {e}"))
}

fn value_at(f: &UserFormula, point: usize) -> Complex {
    let ([zr, zi, cr, ci, pr, pi], n) = POINTS[point];
    let z = one(zr, zi);
    f.step(z, z, one(cr, ci), one(pr, pi), n + 1).get(0)
}

fn error(text: &str) -> FormulaError {
    match UserFormula::compile(text, "") {
        Ok(_) => panic!("{text} should not compile"),
        Err(e) => e,
    }
}

fn close(a: f64, b: f64, tolerance: f64) -> bool {
    (a - b).abs() <= tolerance * (1.0 + b.abs())
}

#[test]
fn matches_the_original_parser() {
    let mut checked = 0;
    let mut failures = Vec::new();
    for line in include_str!("testdata/reference.txt").lines() {
        if line.starts_with('#') {
            continue;
        }
        let (text, values) = line.split_once('|').unwrap();
        let values: Vec<f64> = values.split(' ').map(|v| v.parse().unwrap()).collect();
        let f = compile(text);
        for (point, expected) in values.chunks(2).enumerate() {
            let v = value_at(&f, point);
            if !close(v.re, expected[0], 1e-9) || !close(v.im, expected[1], 1e-9) {
                failures.push(format!("{text} at {point}: {v:?}, expected {expected:?}"));
            }
            checked += 1;
        }
    }
    assert!(
        failures.is_empty(),
        "{} failed:\n{}",
        failures.len(),
        failures.join("\n")
    );
    assert!(checked > 1500, "only {checked} values checked");
}

/// Compares two expressions at every reference point.
#[track_caller]
fn assert_same(a: &str, b: &str) {
    let (fa, fb) = (compile(a), compile(b));
    for point in 0..POINTS.len() {
        let (x, y) = (value_at(&fa, point), value_at(&fb, point));
        assert!(
            close(x.re, y.re, 1e-13) && close(x.im, y.im, 1e-13),
            "{a} = {x:?}, {b} = {y:?}"
        );
    }
}

#[test]
fn accepts_what_upstream_rejects_by_accident() {
    assert_same("-z^2", "0-(z^2)");
    assert_same("+z", "z");
    assert_same("2^-z", "1/(2^z)");
    assert_same("2*-z^2", "0-2*z^2");
    assert_same("sin(-z)", "sin(0-z)");
    assert_same("z*+2", "2z");
    assert_same("z(1-z)", "z*(1-z)");
    assert_same("z c", "z*c");
    assert_same(".5z", "z/2");
    assert_same("logn(2,-3)", "logn(2;(-3))");
    assert_same("inv(z)", "1/z");
}

#[test]
fn corrects_broken_upstream_functions() {
    assert_same("sqr(z)", "z*z");
    // The second cube root is the principal one turned by a third of a circle.
    assert_same("rtni(z;3;0)", "z^(1/3)");
    assert_same("rtni(z;3;1)", "z^(1/3)*exp(i*pi2/3)");
    assert_same("rtni(z;3;1)^3", "z");
}

#[test]
fn real_values_stay_on_the_positive_side_of_branch_cuts() {
    let f = compile("log(-abs(z))");
    for point in 0..POINTS.len() {
        assert_eq!(value_at(&f, point).im, core::f64::consts::PI);
    }
    assert_same("sqrt(-abs(z))", "i*sqrt(abs(z))");
    assert_same("log(-1)", "i*pi");
}

#[test]
fn functions_stay_finite_and_accurate_at_extremes() {
    let at = |text: &str, re, im| {
        compile(text).step(one(re, im), one(re, im), one(0.0, 0.0), one(0.0, 0.0), 1)
    };
    let tan = at("tan(z)", 1.0, 1000.0).get(0);
    assert_eq!((tan.re, tan.im), (0.0, 1.0));
    let coth = at("coth(z)", -1000.0, 1.0).get(0);
    assert_eq!((coth.re, coth.im), (-1.0, 0.0));
    let cot = at("cot(z)", 1e-9, 0.0).get(0);
    assert!(close(cot.re, 1e9, 1e-12));
    let quotient = at("z/z", 1e200, -1e200).get(0);
    assert!(close(quotient.re, 1.0, 1e-15) && quotient.im.abs() < 1e-15);
    assert_eq!(at("z^-2", 0.0, 0.0).get(0), Complex::ZERO);
    assert!(at("1/z", 0.0, 0.0).get(0).re.is_nan());
}

#[test]
fn errors_name_the_problem_and_its_position() {
    use FormulaErrorKind as K;
    let cases: &[(&str, K, core::ops::Range<usize>)] = &[
        ("", K::Empty, 0..0),
        ("  ", K::Empty, 0..2),
        ("z+", K::UnexpectedEnd, 2..2),
        ("(z", K::UnbalancedParentheses, 0..1),
        ("sin(z", K::UnbalancedParentheses, 3..4),
        ("z)", K::UnbalancedParentheses, 1..2),
        ("()", K::UnexpectedToken(")".into()), 1..2),
        ("z*/2", K::UnexpectedToken("/".into()), 2..3),
        ("z;c", K::UnexpectedToken(";".into()), 1..2),
        ("(z,c)", K::UnexpectedToken(",".into()), 2..3),
        ("z # c", K::UnexpectedCharacter('#'), 2..3),
        ("z×c", K::UnexpectedCharacter('×'), 1..3),
        ("z**2", K::DoubledOperator('*'), 1..3),
        ("z^^2", K::DoubledOperator('^'), 1..3),
        ("1 2", K::AdjacentNumbers, 2..3),
        ("1.2.3", K::AdjacentNumbers, 3..5),
        ("{3}", K::InvalidPair, 0..3),
        ("{z,1}", K::InvalidPair, 0..2),
        ("sin z", K::MissingArguments("sin".into()), 0..3),
        ("floor(z)", K::UnsupportedFunction("floor".into()), 0..8),
        (
            "2+pow(z)",
            K::WrongArgumentCount {
                name: "pow".into(),
                expected: 2,
                found: 1,
            },
            2..8,
        ),
        (
            "sin()",
            K::WrongArgumentCount {
                name: "sin".into(),
                expected: 1,
                found: 0,
            },
            0..5,
        ),
        (
            "Sinn(z)",
            K::UnknownFunction {
                name: "sinn".into(),
                suggestion: Some("sin"),
            },
            0..7,
        ),
        (
            "z+q",
            K::UnknownVariable {
                name: "q".into(),
                suggestion: None,
            },
            2..3,
        ),
    ];
    for (text, kind, span) in cases {
        let e = error(text);
        assert_eq!((&e.kind, &e.span), (kind, span), "{text}");
        assert_eq!(e.field, FormulaField::Formula);
    }
    let e = UserFormula::compile("z", "z+").unwrap_err();
    assert_eq!(e.field, FormulaField::Initial);
}

#[test]
fn oversized_input_fails_without_overflowing_the_stack() {
    let nested = |n: usize| format!("{}z{}", "(".repeat(n), ")".repeat(n));
    compile(&nested(MAX_NESTING - 1));
    assert_eq!(error(&nested(MAX_NESTING)).kind, FormulaErrorKind::TooDeep);
    assert_eq!(error(&"-".repeat(1000)).kind, FormulaErrorKind::TooDeep);
    assert_eq!(
        error(&"z".repeat(MAX_SOURCE_LEN + 1)).kind,
        FormulaErrorKind::TooLong
    );
    // A long chain is not nested.
    compile(&vec!["z"; MAX_OPERATIONS].join("+"));
    assert_eq!(
        error(&vec!["z"; MAX_OPERATIONS + 1].join("+")).kind,
        FormulaErrorKind::TooComplex
    );
}

struct Rng(u64);

impl Rng {
    fn below(&mut self, n: usize) -> usize {
        self.0 = crate::random::mix(self.0);
        (self.0 % n as u64) as usize
    }

    fn pick<T: Copy>(&mut self, items: &[T]) -> T {
        items[self.below(items.len())]
    }
}

#[test]
fn random_text_never_panics() {
    let pieces = [
        "z", "c", "p", "n", "i", "pi", "2", ".5", "1e9", "1e999", "+", "-", "*", "/", "^", "(",
        ")", "{", "}", "[", ";", ",", " ", "sin(", "pow(", "rtni(", "rand(", "é", "_", "q", "0",
    ];
    let mut rng = Rng(7);
    let mut compiled = 0;
    for _ in 0..50_000 {
        let text: String = (0..1 + rng.below(12)).map(|_| rng.pick(&pieces)).collect();
        match UserFormula::compile(&text, "") {
            Ok(f) => {
                compiled += 1;
                value_at(&f, 0);
            }
            Err(e) => {
                assert!(text.get(e.span.clone()).is_some(), "{text}: {:?}", e.span);
                assert!(!e.to_string().is_empty());
            }
        }
    }
    assert!(compiled > 1000, "only {compiled} valid formulas");
}

fn random_formula(rng: &mut Rng, depth: usize) -> String {
    if depth == 0 {
        let leaves = [
            "z",
            "z",
            "z",
            "c",
            "c",
            "p",
            "n",
            "2",
            "0.5",
            "i",
            "{0.3,-0.2}",
            "rnd/1e10",
        ];
        return rng.pick(&leaves).to_string();
    }
    let a = random_formula(rng, depth - 1);
    match rng.below(5) {
        0 | 1 => {
            let b = random_formula(rng, depth - 1);
            format!("({a}{}{b})", rng.pick(&["+", "-", "*", "/"]))
        }
        2 => format!("({a})^{}", rng.pick(&["2", "3", "-1", "-3", "1.5", "7"])),
        3 => format!("rtni({a};3;{})", rng.below(3)),
        _ => {
            let functions = [
                "sin", "cos", "tan", "cot", "asin", "acos", "atan", "acot", "sinh", "cosh", "tanh",
                "coth", "exp", "log", "log2", "log10", "sqrt", "sqr", "inv", "abs", "rabs", "re",
                "im", "rand", "-",
            ];
            format!("{}({a})", rng.pick(&functions))
        }
    }
}

fn value_bits(v: Complex) -> [u64; 2] {
    // Any NaN is as good as another.
    [v.re, v.im].map(|v| if v.is_nan() { u64::MAX } else { v.to_bits() })
}

fn bits(end: &OrbitEnd) -> (u32, [u64; 4]) {
    // Any NaN is as good as another.
    let b = |v: f64| if v.is_nan() { u64::MAX } else { v.to_bits() };
    (
        end.iterations,
        [
            b(end.z.re),
            b(end.z.im),
            b(end.norm_sqr),
            b(end.previous_norm_sqr),
        ],
    )
}

#[test]
fn four_lanes_match_one_exactly() {
    let mut rng = Rng(11);
    let edge = [0.0, -0.0, 1.0, -1.0, 1e-300, 1e300, f64::INFINITY, f64::NAN];
    let mut escapes = 0;
    for round in 0..1500 {
        let depth = 1 + rng.below(4);
        let text = random_formula(&mut rng, depth);
        let initial = rng.pick(&["", "0", "c^2", "rand(1)"]);
        let f = UserFormula::compile(&text, initial).unwrap_or_else(|e| panic!("{text}: {e}"));
        let mut c = Lanes::<4>::ZERO;
        for lane in 0..4 {
            let mut part = || match round % 5 {
                0 => rng.pick(&edge),
                _ => rng.below(4001) as f64 / 1000.0 - 2.0,
            };
            c.set(lane, Complex::new(part(), part()));
        }
        let start = f.start(c, c);
        let four = f.iterate(start, c, 60, 16.0, false);
        for (lane, end4) in four.iter().enumerate() {
            let c1 = Lanes::<1>::splat(c.get(lane));
            let end = f.iterate(f.start(c1, c1), c1, 60, 16.0, false)[0];
            assert_eq!(bits(end4), bits(&end), "{text} at {:?}", c.get(lane));
            escapes += u32::from(end.iterations < 60 && end.iterations > 0);
        }
    }
    assert!(escapes > 500, "only {escapes} orbits escaped");
}

#[test]
fn fused_operations_match_separate_ones_exactly() {
    let mut rng = Rng(5);
    let edge = [0.0, -0.0, 1.0, -1.0, 1e-300, 1e300, f64::INFINITY, f64::NAN];
    let mut texts: Vec<String> = [
        UserFormula::DEFAULT_FORMULA,
        "z^2+c",
        "c+z*p",
        "0.5z+c",
        "re(z)*z+c",
        "i*im(z)+z",
        "log(rabs(z)-i*im(z)*-1)",
        "sqrt(re(z)+i*im(z))",
        "(re(z)*im(z)+c)*(re(z)*im(z)+p)",
        "z*z+z*c",
    ]
    .map(String::from)
    .to_vec();
    texts.extend((0..4000).map(|_| {
        let depth = 1 + rng.below(4);
        random_formula(&mut rng, depth)
    }));
    let mut fused = 0;
    for text in texts {
        let f = compile(&text);
        let expanded = f.ir().expand_powers();
        let merged = expanded.fuse();
        fused += u32::from(merged != expanded);
        let separate = Program::from_expanded(&expanded, 1).unwrap();
        let merged = Program::from_expanded(&merged, 1).unwrap();
        for round in 0..12 {
            let mut lanes = || {
                let mut part = || match round % 2 {
                    0 => rng.pick(&edge),
                    _ => rng.below(4001) as f64 / 1000.0 - 2.0,
                };
                Lanes::<4> {
                    re: std::array::from_fn(|_| part()),
                    im: std::array::from_fn(|_| part()),
                }
            };
            let (z, c, p) = (lanes(), lanes(), lanes());
            let (a, b) = (
                separate.evaluate(z, z, c, p, 3),
                merged.evaluate(z, z, c, p, 3),
            );
            for lane in 0..4 {
                assert_eq!(
                    value_bits(a.get(lane)),
                    value_bits(b.get(lane)),
                    "{text} at z={:?} c={:?} p={:?}",
                    z.get(lane),
                    c.get(lane),
                    p.get(lane)
                );
            }
        }
    }
    assert!(fused > 150, "only {fused} formulas changed");
}

#[test]
fn iterating_matches_single_steps() {
    // Uses all inputs, so it covers how each advances between steps.
    let f = UserFormula::compile("z^2+c+p/(5+n)+rand(0.01)", "c/2").unwrap();
    let c = one(-0.4, 0.55);
    let start = f.start(c, c);
    let mut z = start;
    assert_eq!(z.get(0), Complex::new(-0.2, 0.275));
    let mut p = one(0.0, 0.0);
    for n in 1..=20 {
        let next = f.step(start, z, c, p, n);
        (p, z) = (z, next);
        let end = f.iterate(f.start(c, c), c, n, 1e6, false)[0];
        assert_eq!((end.iterations, end.z), (n, z.get(0)));
    }
}

#[test]
fn n_repeats_its_first_value_as_in_xaos() {
    let f = compile("z+n");
    let zero = one(0.0, 0.0);
    let sums = [1, 2, 3, 4, 5].map(|limit| f.iterate(zero, zero, limit, 1e6, false)[0].z.re);
    assert_eq!(sums, [1.0, 2.0, 4.0, 7.0, 11.0]);
}

#[test]
fn escape_counts_match_the_built_in_formulas() {
    use crate::fractal::{FormulaEvaluator, FormulaId, FractalSpec};
    let cases = [
        ("z^2+c", FormulaId::Mandel),
        ("z^3+c", FormulaId::Mandel3),
        ("z^4+c", FormulaId::Mandel4),
        ("z^9+c", FormulaId::Mandel9),
        ("(abs(re(z))+i*abs(im(z)))^2+c", FormulaId::BurningShip),
    ];
    for (text, id) in cases {
        let f = compile(text);
        let mut spec = FractalSpec::for_formula(id);
        spec.max_iterations = 300;
        let built_in = FormulaEvaluator::from_spec(&spec, 0.0);
        let mut different = 0;
        for y in 0..80 {
            for x in 0..80 {
                let (re, im) = (f64::from(x) / 26.0 - 2.03, f64::from(y) / 32.0 - 1.27);
                let c = one(re, im);
                let end = f.iterate(c, c, 300, spec.bailout_sq, false)[0];
                let expected = built_in.evaluate_sample(re, im, false);
                let count = if expected.is_interior() {
                    300
                } else {
                    expected.iter
                };
                different += u32::from(count != end.iterations);
            }
        }
        // Orbits near the boundary amplify the last bit of rounding.
        assert!(different <= 6, "{text}: {different} of 6400 differ");
    }
}

#[test]
fn random_numbers_repeat_but_vary() {
    let f = compile("rand(1)");
    let (z, zero) = (one(0.1, 0.2), one(0.0, 0.0));
    let at = |f: &UserFormula, c, n| f.step(z, z, c, zero, n).get(0).re;
    let first = at(&f, one(0.3, 0.4), 1);
    assert!((0.0..1.0).contains(&first));
    assert_eq!(first, at(&compile("RAND( 1 )"), one(0.3, 0.4), 1));
    assert_ne!(first, at(&f, one(0.3, 0.4), 2));
    assert_ne!(first, at(&f, one(0.3, 0.41), 1));
    assert_ne!(at(&compile("rand(1)-rand(1)"), one(0.3, 0.4), 1), 0.0);
    let rnd = compile("rnd");
    assert_eq!(value_at(&rnd, 0), value_at(&rnd, 3));
}

#[test]
fn intermediate_representation_is_typed_shared_and_folded() {
    let f = compile("sin(z)*sin(z)+(2*3-6)*c+2^3");
    let sines = f
        .ir()
        .values()
        .iter()
        .filter(|v| matches!(v.op, Op::Call(..)));
    assert_eq!(sines.count(), 1);
    assert!(f
        .ir()
        .values()
        .iter()
        .any(|v| v.op == Op::Constant(Complex::real(8.0))));

    let ir = compile("abs(im(z))^3+c").ir().clone();
    let cube = ir.values().iter().find(|v| matches!(v.op, Op::Powi(_, 3)));
    assert_eq!(cube.unwrap().ty, ValueType::Real);
    let expanded = ir.expand_powers();
    assert!(!expanded
        .values()
        .iter()
        .any(|v| matches!(v.op, Op::Powi(..))));

    // Unused operations disappear.
    assert_eq!(compile("im(re(z))").ir().values().len(), 1);
}

#[test]
fn mirrored_formulas_give_conjugate_orbits() {
    let functions = [
        "exp", "sin", "cos", "tan", "cot", "sinh", "cosh", "tanh", "coth",
    ];
    let mut formulas: Vec<String> = functions
        .iter()
        .flat_map(|f| [format!("{f}(z)+c"), format!("{f}(z*c)/(z-1)")])
        .collect();
    for text in [
        "z^2+c",
        "z^-3+c",
        "z^2+p/2+c",
        "abs(z)*z+c",
        "rabs(z)*z-re(c)/n",
        "1/z+c",
    ] {
        formulas.push(text.to_string());
    }
    assert!(formulas.iter().all(|text| compile(text).mirrors()));
    let mut rng = Rng(11);
    while formulas.len() < 400 {
        let text = random_formula(&mut rng, 3);
        if UserFormula::compile(&text, "").is_ok_and(|f| f.mirrors()) {
            formulas.push(text);
        }
    }
    let parts = [
        0.0,
        0.3,
        -0.7,
        1.0,
        -2.1,
        40.0,
        1e-200,
        1e200,
        f64::INFINITY,
    ];
    let same = |a: f64, b: f64| a == b || (a.is_nan() && b.is_nan());
    for text in &formulas {
        let f = compile(text);
        for re in parts {
            for im in parts {
                for bailout in [4.0, f64::INFINITY] {
                    let run = |im: f64| {
                        let (z, c) = (one(re, im), one(0.4 - re, im * 0.5));
                        f.iterate(z, c, 40, bailout, false)[0]
                    };
                    let (a, b) = (run(im), run(-im));
                    assert_eq!(a.iterations, b.iterations, "{text} at {re},{im}");
                    assert!(
                        same(a.z.re, b.z.re)
                            && same(a.z.im, -b.z.im)
                            && same(a.norm_sqr, b.norm_sqr)
                            && same(a.previous_norm_sqr, b.previous_norm_sqr),
                        "{text} at {re},{im}: {a:?} {b:?}"
                    );
                }
            }
        }
    }
}

#[test]
fn formulas_that_may_not_mirror_are_refused() {
    for text in [
        "z^2+c+i",
        UserFormula::DEFAULT_FORMULA,
        "im(z)^2+c",
        "log(z)+c",
        "z^1.5+c",
        "sqrt(z)+c",
        "asin(z)+c",
        "z^2+c+rand(0.1)",
    ] {
        assert!(!compile(text).mirrors(), "{text}");
    }
    assert!(UserFormula::compile("z^2+c", "c/2").unwrap().mirrors());
    assert!(!UserFormula::compile("z^2+c", "c+i").unwrap().mirrors());
}

#[test]
fn reports_properties_that_other_stages_rely_on() {
    assert!(compile("z^2+c").ir().is_holomorphic());
    assert!(compile("sin(z)/c+re(i+2)").ir().is_holomorphic());
    assert!(!compile("re(z)+c").ir().is_holomorphic());
    assert!(compile("z^2+c").supports_periodicity());
    for text in ["z+p", "z*n", "z+rand(1)"] {
        assert!(!compile(text).supports_periodicity(), "{text}");
    }
    assert!(compile("z^2+n").ir().reads(Input::N));
}

#[test]
fn every_node_follows_its_operands() {
    let ast = parse("sin(z^2+c)*-(p/2)").unwrap();
    for (i, node) in ast.nodes.iter().enumerate() {
        let operands = match &node.kind {
            super::parser::NodeKind::Negate(a) => vec![*a],
            super::parser::NodeKind::Binary(_, a, b) => vec![*a, *b],
            super::parser::NodeKind::Call(_, args) => args.clone(),
            _ => vec![],
        };
        assert!(operands.iter().all(|o| *o < i));
    }
}

/// `cargo test --release -p xaos-core formula_speed -- --ignored --nocapture`
#[test]
#[ignore = "measures speed"]
fn formula_speed() {
    use crate::fractal::{FormulaEvaluator, FormulaId, FractalSpec};
    use std::hint::black_box;
    use std::time::Instant;
    let grid: Vec<([f64; 4], [f64; 4])> = (0..2500)
        .map(|i| {
            let x = std::array::from_fn(|l| f64::from(i % 50 * 4 + l as i32) / 80.0 - 2.0);
            (x, [f64::from(i / 50) / 20.0 - 1.25; 4])
        })
        .collect();
    let limit = 1000;
    for (text, id) in [
        ("z^2+c", Some(FormulaId::Mandel)),
        ("z^3+c", Some(FormulaId::Mandel3)),
        (UserFormula::DEFAULT_FORMULA, Some(FormulaId::BurningShip)),
        ("(z^5)+((0.8+0.4i)*(z^4))+z+c", None),
        ("cosh(z^3+c)sinh(z^1.2)+c", None),
        ("sin(z)+c", None),
    ] {
        let f = compile(text);
        let run = || {
            let time = Instant::now();
            let mut steps = 0u64;
            for &(re, im) in &grid {
                let c = Lanes { re, im };
                for end in black_box(f.iterate(c, c, limit, 256.0, false)) {
                    steps += u64::from(end.iterations);
                }
            }
            (time.elapsed().as_secs_f64(), steps)
        };
        run();
        let (seconds, steps) = (0..5)
            .map(|_| run())
            .min_by(|a, b| a.0.total_cmp(&b.0))
            .unwrap();
        let rate = steps as f64 / seconds / 1e6;
        let mut line = format!("{text:32} {rate:8.1} M steps/s");
        if let Some(id) = id {
            let mut spec = FractalSpec::for_formula(id);
            spec.max_iterations = limit;
            // The shared kernel. The Mandelbrot fast path also skips known interior areas.
            spec.z0_offset = (1e-18, 0.0);
            let e = FormulaEvaluator::from_spec(&spec, 0.0);
            let built_in = (0..6)
                .map(|_| {
                    let time = Instant::now();
                    for &(x, y) in &grid {
                        black_box(e.evaluate_4_samples(x, y, false));
                    }
                    time.elapsed().as_secs_f64()
                })
                .fold(f64::MAX, f64::min);
            line += &format!(", {:.1} times slower than built in", seconds / built_in);
        }
        println!("{line}");
    }
}

#[test]
fn derivatives_match_finite_differences() {
    let c = Complex::new(-0.4, 0.55);
    let z = Complex::new(0.3, -0.7);
    for text in [
        "z^2+c",
        "c*z*(1-z)",
        "z^3/3-(c^2-z)*(2-i)+c^3",
        "-(z-c)^5+z^1+z^0",
        "sqr(z)*sqr(c)-c",
        "3",
    ] {
        let formula = compile(text);
        let value = |program: &Program, z: Complex, c: Complex| {
            let (z, c) = (Lanes::<1>::splat(z), Lanes::splat(c));
            program.evaluate(z, z, c, Lanes::ZERO, 1).get(0)
        };
        for input in [Input::Z, Input::C] {
            let slope = Program::new(&formula.ir().derivative(input).unwrap(), 0).unwrap();
            let got = value(&slope, z, c);
            let h = 1e-5;
            let moved = |by: f64| match input {
                Input::Z => value(&formula.step, Complex::new(z.re + by, z.im), c),
                _ => value(&formula.step, z, Complex::new(c.re + by, c.im)),
            };
            let difference = moved(h).sub(moved(-h)).div(Complex::real(2.0 * h));
            let error = got.sub(difference).modulus();
            assert!(error < 1e-8, "{text} by {input:?}: {got:?} {difference:?}");
        }
    }
}

#[test]
fn only_polynomials_have_derivatives() {
    for text in [
        "sin(z)",
        "c/z",
        "z^-1",
        "z^2.5",
        "re(z)",
        "abs(z)",
        "p+z/sin(z)",
        "z^c",
    ] {
        assert!(compile(text).ir().derivative(Input::Z).is_none(), "{text}");
    }
    // What doesn't depend on `z` may be anything.
    assert!(compile("sin(c)*z^2").ir().derivative(Input::Z).is_some());
    for (formula, initial, supported) in [
        ("z^2+c", "", true),
        ("c*z*(1-z)", "0.5", true),
        ("z^2+c", "c^2/2", true),
        ("z^2+c", "sin(c)", false),
        ("sin(z)+c", "0", false),
        ("z^2+c+p", "0", false),
    ] {
        let formula = UserFormula::compile(formula, initial).unwrap();
        assert_eq!(formula.supports_distance_estimation(), supported);
    }
}

#[test]
fn initial_values_give_the_same_bits_with_any_number_of_registers() {
    // Each distinct constant takes a register, so more terms need more registers.
    for (terms, registers) in [(2, 0..=16), (10, 17..=64), (40, 65..=256)] {
        let initial = (1..=terms)
            .map(|k| format!("sin(c*{})", 1.0 + k as f64 / 100.0))
            .collect::<Vec<_>>()
            .join("+");
        let f = UserFormula::compile("z^2+c", &initial).unwrap_or_else(|e| panic!("{e}"));
        let program = f.start.as_ref().expect("an initial value");
        assert!(
            registers.contains(&program.registers()),
            "{terms} terms: {}",
            program.registers()
        );
        for ([_, _, re, im, _, _], _) in POINTS {
            let c = Complex::new(re, im);
            let expected = program
                .evaluate_with::<1, 256>(one(re, im), one(re, im), one(re, im), Lanes::ZERO, 0)
                .get(0);
            assert_eq!(
                f.start(one(re, im), one(re, im)).get(0),
                expected,
                "{terms}"
            );
            let four = f.start::<4>(Lanes::splat(c), Lanes::splat(c));
            let eight = f.start::<8>(Lanes::splat(c), Lanes::splat(c));
            assert!((0..4).all(|lane| four.get(lane) == expected), "{terms}");
            assert!((0..8).all(|lane| eight.get(lane) == expected), "{terms}");
        }
    }
}

#[test]
fn the_named_deep_zoom_functions_are_the_ones_that_zoom_deep() {
    // Messages name these as whole powers, division and the absolute value of a real number.
    let described_otherwise = ["sqr", "inv", "rabs"];
    for (name, arguments) in super::lower::functions() {
        if arguments != 1 {
            continue;
        }
        let formula = UserFormula::compile(&format!("z^2+c+0.001*{name}(z)"), "0").unwrap();
        let named = DEEP_ZOOM_FUNCTIONS.contains(&name) || described_otherwise.contains(&name);
        assert_eq!(formula.supports_deep_zoom(), named, "{name}");
    }
}

/// The slowest thumbnail the limits allow: as many different `sin` terms as fit, small enough that orbits
/// stay bounded, so many pixels run all 64 iterations.
/// `./dev test --release slowest_user_thumbnail -- --ignored --nocapture`
#[test]
#[ignore = "measures speed"]
fn slowest_user_thumbnail() {
    use crate::fractal::{render_formula_thumbnail, Formula};
    use crate::palette::TrueColorPalette;
    use std::time::Instant;
    let text = |n: usize| {
        let terms: Vec<String> = (1..=n).map(|k| format!("sin(z+{k})")).collect();
        format!("z^2+c+0.001*({})", terms.join("+"))
    };
    // The most terms within the limit on operations.
    let text = (1..=100)
        .map(text)
        .take_while(|text| Formula::user(text, "0").is_ok())
        .last()
        .unwrap();
    let formula = Formula::user(&text, "0").unwrap();
    let operations = formula.as_user().unwrap().ir().values().len();
    let palette = TrueColorPalette::xaos_default();
    for _ in 0..3 {
        let time = Instant::now();
        let pixels = render_formula_thumbnail(formula.clone(), 300, 225, 64, &palette);
        let ms = time.elapsed().as_secs_f64() * 1000.0;
        println!("{} bytes, {operations} operations: {ms:.0} ms", text.len());
        assert_eq!(pixels.len(), 300 * 225);
    }
    // The gallery draws a row at a time within 8 ms a frame, so the slowest row of the
    // largest thumbnail bounds the time a frame spends on thumbnails.
    let mut spec = crate::fractal::FractalSpec::for_formula(formula.clone());
    spec.max_iterations = 64;
    let viewport = formula.default_viewport();
    let mut job = crate::fractal::ThumbnailJob::new(spec, &viewport, 512, 384);
    let mut slowest = 0.0f64;
    loop {
        let time = Instant::now();
        let done = job.draw_rows(1, &palette);
        slowest = slowest.max(time.elapsed().as_secs_f64() * 1000.0);
        if done {
            break;
        }
    }
    println!("slowest row of 512×384: {slowest:.1} ms");
}
