#![doc = "Binary for building the CanopyMRV Odra contract Wasm."]
#![no_std]
#![cfg_attr(target_arch = "wasm32", no_main)]
#![allow(unused_imports, clippy::single_component_path_imports)]

use canopy_mrv_registry;

#[cfg(not(target_arch = "wasm32"))]
fn main() {}
