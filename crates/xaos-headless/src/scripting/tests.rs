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

//! Plays the bundled tutorials and scenes, with their translations, on the script runtime.

use xaos_core::fractal::PlaneTransform;
use xaos_core::nav::SessionController;
use xaos_core::overlay::OverlayScene;
use xaos_core::palette::OutColorMode;
use xaos_core::scene::SceneFile;

use super::ScriptRuntime;
use crate::i18n::Localizer;

#[test]
fn the_introduction_has_a_length_and_can_seek() {
    let mut rt = ScriptRuntime::new();
    let mut session = SessionController::new();
    let mut overlay = OverlayScene::new();
    let loc = Localizer::for_locale("en-US").active_locale();
    let intro = crate::tutorials::find_tutorial("intro").expect("intro");
    rt.load_script(intro.title, intro.script, &mut session, &mut overlay, loc)
        .expect("intro loads");
    let intro_dur = rt.total_duration_secs().expect("intro has finite duration");
    assert!(
        intro_dur > 30.0,
        "expected intro duration > 30s, got {intro_dur}"
    );
    let mid = intro_dur * 0.5;
    rt.seek(mid, &mut session, &mut overlay, loc)
        .expect("intro seek succeeds");
    assert!((rt.elapsed_secs() - mid).abs() < 1e-6);
}

#[test]
fn mset_scene_after_nat7_keeps_bailout_four_and_iter_plus_real() {
    let mut rt = ScriptRuntime::new();
    let mut session = SessionController::new();
    let mut overlay = OverlayScene::new();
    let loc = Localizer::for_locale("en-US").active_locale();

    let mset = crate::tutorials::find_tutorial("mset").expect("mset");
    rt.load_script(mset.title, mset.script, &mut session, &mut overlay, loc)
        .expect("mset loads");
    // Advance through the tutorial looking for the exact scene right after cat-nat7
    // (view centered at 0.294490997, -0.0163372737 with max_iter = 144).
    let mut saw_scene = false;
    for _ in 0..400 {
        rt.tick(0.5, &mut session, &mut overlay, loc, true);
        let st = session.state();
        if st.calculation.manual_max_iterations == Some(144)
            && (st.viewport.center_x.to_f64() - 0.294490997).abs() < 1e-6
        {
            assert_eq!(
                st.calculation.bailout_radius_sq, 4.0,
                "mset 1:51 scene must keep bailout=4.0"
            );
            assert_eq!(
                st.palette.coloring.out_mode,
                OutColorMode::IterPlusReal,
                "mset 1:51 scene must use iter+real"
            );
            saw_scene = true;
            break;
        }
    }
    assert!(saw_scene, "did not reach the mset scene after cat-nat7");
}

#[test]
fn captions_follow_the_language() {
    let mut rt = ScriptRuntime::new();
    let mut session = SessionController::new();
    let mut overlay = OverlayScene::new();
    let en_loc = Localizer::for_locale("en-US").active_locale();
    let es_loc = Localizer::for_locale("es").active_locale();
    let mset = crate::tutorials::find_tutorial("mset").expect("mset");
    rt.load_script(mset.title, mset.script, &mut session, &mut overlay, en_loc)
        .expect("mset loads in en-US");
    assert_eq!(
        overlay.subtitles[0].text,
        "Undoubtedly the most famous fractal is.."
    );
    rt.load_script(mset.title, mset.script, &mut session, &mut overlay, es_loc)
        .expect("mset loads in es");
    assert_eq!(
        overlay.subtitles[0].text,
        "Sin lugar a dudas el fractal\nmás famoso es..."
    );
}

/// Plays a script to its end, pausing wherever it waits. Returns the captions it showed.
fn play_to_end(name: &str, script: &str) -> std::collections::BTreeSet<String> {
    let loc = Localizer::for_locale("en-US").active_locale();
    let mut session = SessionController::new();
    let mut overlay = OverlayScene::new();
    let mut rt = ScriptRuntime::new();
    rt.load_script(name, script, &mut session, &mut overlay, loc)
        .unwrap_or_else(|problem| panic!("{name}: {problem}"));
    let mut captions = std::collections::BTreeSet::new();
    loop {
        captions.extend(overlay.subtitles.iter().map(|caption| caption.text.clone()));
        let step = rt.next_event_dt().unwrap_or(0.0);
        if !rt.tick(step, &mut session, &mut overlay, loc, true) {
            break;
        }
    }
    assert_eq!(rt.last_error(), None, "{name}");
    captions
}

#[test]
fn tutorials_play_to_the_end_with_captions_in_every_language() {
    use crate::i18n::{captions_for, SUPPORTED_LOCALES};
    use std::collections::BTreeSet;

    // Formulas and command listings read the same in every language.
    let is_code = |text: &str| {
        text.is_empty()
            || text.starts_with("z=")
            || text.starts_with("\nxaos.")
            || (text.starts_with("z^") && !text.contains(' '))
    };
    let players: Vec<_> = crate::tutorials::tutorials()
        .map(|tutorial| std::thread::spawn(|| play_to_end(tutorial.path, tutorial.script)))
        .collect();
    let mut captions = BTreeSet::new();
    for player in players {
        captions.extend(player.join().unwrap());
    }
    captions.retain(|text| !is_code(text));
    assert!(
        captions.len() > 350,
        "only {} captions found",
        captions.len()
    );

    for info in SUPPORTED_LOCALES.iter().filter(|info| info.code != "en-US") {
        let translated: BTreeSet<_> = captions_for(info.code).keys().cloned().collect();
        let missing: Vec<_> = captions.difference(&translated).collect();
        assert!(
            missing.is_empty(),
            "{} lacks captions: {missing:?}",
            info.code
        );
        let unused: Vec<_> = translated.difference(&captions).collect();
        assert!(
            unused.is_empty(),
            "{} has unused captions: {unused:?}",
            info.code
        );
    }

    let mset = crate::tutorials::find_tutorial("mset").expect("mset");
    let en_text = "Undoubtedly the most famous fractal is..";
    for code in [
        "ar", "bn", "he", "hi", "hy", "id", "is", "ja", "ko", "nl", "pl", "sk", "sr", "sv", "tr",
        "uk", "vi", "zh", "zh-TW",
    ] {
        let mut rt = ScriptRuntime::new();
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let loc = Localizer::for_locale(code).active_locale();
        rt.load_script(mset.title, mset.script, &mut session, &mut overlay, loc)
            .unwrap_or_else(|e| panic!("mset failed in {code}: {e}"));
        assert_eq!(overlay.subtitles.len(), 1);
        assert_ne!(
            overlay.subtitles[0].text, en_text,
            "mset first subtitle stayed English in locale {code}"
        );
    }

    // Verify Traditional Chinese resolves distinctly from Simplified Chinese.
    let mut rt = ScriptRuntime::new();
    let mut session = SessionController::new();
    let mut overlay_zh = OverlayScene::new();
    let mut overlay_tw = OverlayScene::new();
    rt.load_script(
        mset.title,
        mset.script,
        &mut session,
        &mut overlay_zh,
        Localizer::for_locale("zh").active_locale(),
    )
    .expect("mset loads in zh");
    rt.load_script(
        mset.title,
        mset.script,
        &mut session,
        &mut overlay_tw,
        Localizer::for_locale("zh-TW").active_locale(),
    )
    .expect("mset loads in zh-TW");
    assert_ne!(overlay_zh.subtitles[0].text, overlay_tw.subtitles[0].text);
}

#[test]
fn a_saved_position_gives_the_same_state_in_a_script() {
    let mut session = SessionController::new();
    for example in crate::bundled_assets::BUNDLED_EXAMPLES.iter().step_by(20) {
        let position = SceneFile::from_json(example.content).unwrap();
        run(
            &format!("xaos.setScene({});", example.content),
            &mut session,
        )
        .unwrap();
        let found = SceneFile::from_session_state(session.snapshot(), position.meta.clone());
        assert_eq!(found.to_json(), position.to_json(), "{}", example.id);
    }
}

#[test]
fn a_script_can_play_a_tutorial() {
    let mut session = SessionController::new();
    run(
        r#"
        await playTutorial("shared/incoloring");
        if (xaos.getScene().coloring.inside !== "sinre2im2") throw new Error("too early");
        xaos.setPlane("lambda");
        "#,
        &mut session,
    )
    .unwrap();
    assert_eq!(session.state().plane, PlaneTransform::Lambda);

    let problem = run("await playTutorial('missing');", &mut session).unwrap_err();
    assert!(
        problem.contains("There is no tutorial \"missing\""),
        "{problem}"
    );
}

#[test]
fn playlists_have_a_length_and_can_seek() {
    let loc = Localizer::for_locale("en-US").active_locale();
    let mut session = SessionController::new();
    let mut overlay = OverlayScene::new();
    let mut rt = ScriptRuntime::new();
    let list = crate::tutorials::find_tutorial("fmath").unwrap();
    rt.load_script(list.title, list.script, &mut session, &mut overlay, loc)
        .unwrap();
    let length = rt.total_duration_secs().unwrap();
    rt.seek(length - 1.0, &mut session, &mut overlay, loc)
        .unwrap();
    assert!((rt.elapsed_secs() - (length - 1.0)).abs() < 1e-6);
    assert!(overlay.subtitles[0]
        .text
        .starts_with("So many calculations"));
}

fn run(script: &str, session: &mut SessionController) -> Result<(), String> {
    let loc = "en-US";
    let mut overlay = OverlayScene::new();
    let mut rt = ScriptRuntime::new();
    rt.load_script("test", script, session, &mut overlay, loc)?;
    while rt.tick(0.05, session, &mut overlay, loc, true) {}
    rt.last_error()
        .map_or(Ok(()), |problem| Err(problem.to_string()))
}
